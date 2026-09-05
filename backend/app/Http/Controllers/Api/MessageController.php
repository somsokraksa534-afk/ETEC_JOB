<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Message;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $messages = Message::with(['sender', 'receiver', 'application'])
            ->where('sender_id', $user->id)
            ->orWhere('receiver_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function byApplication(Request $request, $applicationId)
    {
        $user = $request->user();
        $application = Application::with(['job'])->find($applicationId);

        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'Application not found'
            ], 404);
        }

        // Check if user has access
        if ($user->role === 'seeker' && $application->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied'
            ], 403);
        }

        if ($user->role === 'employer') {
            $company = $user->company;
            if (!$company || $application->job->company_id !== $company->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied'
                ], 403);
            }
        }

        $messages = Message::with(['sender', 'receiver'])
            ->where('application_id', $applicationId)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'receiver_id' => 'required|exists:users,id',
            'application_id' => 'nullable|exists:applications,id',
            'message' => 'required|string|max:5000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Check if sender and receiver are different
        if ($user->id == $request->receiver_id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot send a message to yourself'
            ], 400);
        }

        $message = Message::create([
            'sender_id' => $user->id,
            'receiver_id' => $request->receiver_id,
            'application_id' => $request->application_id,
            'message' => $request->message,
        ]);

        // Notify receiver
        Notification::create([
            'user_id' => $request->receiver_id,
            'title' => 'New Message',
            'message' => "You have received a new message from {$user->name}",
            'type' => 'message',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Message sent successfully',
            'data' => $message->load(['sender', 'receiver'])
        ], 201);
    }

    public function conversation(Request $request, $userId)
    {
        $user = $request->user();

        $messages = Message::with(['sender', 'receiver'])
            ->where(function ($query) use ($user, $userId) {
                $query->where('sender_id', $user->id)
                    ->where('receiver_id', $userId);
            })
            ->orWhere(function ($query) use ($user, $userId) {
                $query->where('sender_id', $userId)
                    ->where('receiver_id', $user->id);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        // Mark messages as read
        Message::where('sender_id', $userId)
            ->where('receiver_id', $user->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function chatUsers(Request $request)
    {
        $user = $request->user();

        $sentUserIds = Message::where('sender_id', $user->id)->pluck('receiver_id');
        $receivedUserIds = Message::where('receiver_id', $user->id)->pluck('sender_id');
        $userIds = $sentUserIds->merge($receivedUserIds)->unique();

        $users = User::whereIn('id', $userIds)
            ->select('id', 'name', 'email', 'avatar', 'role')
            ->get();

        foreach ($users as $chatUser) {
            $lastMessage = Message::where(function ($query) use ($user, $chatUser) {
                $query->where('sender_id', $user->id)
                    ->where('receiver_id', $chatUser->id);
            })->orWhere(function ($query) use ($user, $chatUser) {
                $query->where('sender_id', $chatUser->id)
                    ->where('receiver_id', $user->id);
            })->orderBy('created_at', 'desc')->first();

            $chatUser->last_message = $lastMessage ? $lastMessage->message : null;
            $chatUser->last_message_time = $lastMessage ? $lastMessage->created_at : null;
            $chatUser->unread_count = Message::where('sender_id', $chatUser->id)
                ->where('receiver_id', $user->id)
                ->whereNull('read_at')
                ->count();
        }

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    public function unreadCount(Request $request)
    {
        $count = Message::where('receiver_id', $request->user()->id)
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'success' => true,
            'data' => ['count' => $count]
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $message = Message::where('receiver_id', $request->user()->id)->find($id);

        if (!$message) {
            return response()->json([
                'success' => false,
                'message' => 'Message not found'
            ], 404);
        }

        $message->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Message marked as read'
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $message = Message::where('sender_id', $request->user()->id)->find($id);

        if (!$message) {
            return response()->json([
                'success' => false,
                'message' => 'Message not found'
            ], 404);
        }

        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'Message deleted'
        ]);
    }
}
