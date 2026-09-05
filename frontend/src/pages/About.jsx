import React, { useEffect } from "react";
import mony from "../assets/image/MONY.jpg";
import raksa from "../assets/image/raksa.jpg";
import {
  Briefcase,
  Users,
  Award,
  Target,
  Heart,
  Globe,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";

// Inline Brand Icons
const GithubIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TwitterIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const About = () => {
  // Dynamically load Kantumruy Pro from Google Fonts
  useEffect(() => {
    const fontId = "kantumruy-pro-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.href =
        "https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }, []);

  const features = [
    {
      icon: Briefcase,
      title: "ឱកាសការងាររាប់ពាន់",
      description:
        "ស្វែងរកការងារដែលបានជ្រើសរើសយ៉ាងសម្រិតសម្រាំងពីក្រុមហ៊ុនឈានមុខជុំវិញពិភពលោក។",
      color: "from-blue-500/10 to-indigo-500/10 text-blue-600 border-blue-100",
    },
    {
      icon: Users,
      title: "ក្រុមហ៊ុនកំពូលៗ",
      description:
        "ភ្ជាប់ទំនាក់ទំនងផ្ទាល់ជាមួយអ្នកជ្រើសរើសបុគ្គលិក និងអ្នកគ្រប់គ្រងការងារ។",
      color:
        "from-violet-500/10 to-purple-500/10 text-violet-600 border-violet-100",
    },
    {
      icon: Award,
      title: "ការអភិវឌ្ឍន៍អាជីព",
      description:
        "រៀបចំផ្លូវអាជីពឱ្យត្រូវទៅនឹងជំនាញ និងគោលដៅវែងឆ្ងាយរបស់អ្នក។",
      color:
        "from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-100",
    },
    {
      icon: Target,
      title: "ការផ្គូផ្គងឆ្លាតវៃ",
      description:
        "ប្រព័ន្ធ AI ស្វែងរកការងារដែលសមស្របបំផុតទៅនឹងបទពិសោធន៍របស់អ្នក។",
      color:
        "from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-100",
    },
    {
      icon: Heart,
      title: "ការជូនដំណឹងការងារ",
      description:
        "ទទួលបានការជូនដំណឹងភ្លាមៗនៅពេលមានការងារថ្មីៗដែលត្រូវនឹងចំណង់ចំណូលចិត្តរបស់អ្នក។",
      color: "from-rose-500/10 to-pink-500/10 text-rose-600 border-rose-100",
    },
    {
      icon: Globe,
      title: "បណ្តាញទូទាំងពិភពលោក",
      description:
        "ស្វែងរកការងារបែប Remote និងឱកាសធ្វើការនៅក្រៅប្រទេសយ៉ាងងាយស្រួល។",
      color: "from-sky-500/10 to-cyan-500/10 text-sky-600 border-sky-100",
    },
  ];

  const team = [
    {
      name: "MO NY",
      role: "លោកគ្រូបង្រៀន",
      bio: "អ្នកដឹកនាំដែលមានចក្ខុវិស័យវែងឆ្ងាយក្នុងការបង្កើតបច្ចេកវិទ្យាស្វែងរកការងារសម័យទំនើប។",
      avatar: mony,
      socials: { linkedin: "#", twitter: "#", github: "#" },
    },
    {
      name: "សោម សុខរក្សា",
      role: "ជាអ្នកបង្កើតប្រព័ន្ធ",
      bio: "អ្នកបង្កើតប្រព័ន្ធបច្ចេកវិទ្យាដែលមានប្រសិទ្ធភាពខ្ពស់ និងបទពិសោធន៍ប្រើប្រាស់រលូន។",
      avatar: raksa,
      socials: { linkedin: "#", twitter: "#", github: "#" },
    },
  ];

  return (
    <div className="relative min-h-screen text-slate-800 py-16 px-4 sm:px-6 lg:px-8 font-['Kantumruy_Pro',sans-serif]">
      <div className="max-w-7xl mx-auto space-y-20">
        {/* Hero Section */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs sm:text-sm font-bold tracking-wide mb-2 shadow-sm">
            <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
            <span>ផ្លាស់ប្តូរបទពិសោធន៍អាជីពរបស់អ្នកជាមួយបច្ចេកវិទ្យាទំនើប</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.3]">
            ស្វែងរក{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              អនាគតអាជីព
            </span>{" "}
            ដែលសាកសមបំផុតសម្រាប់អ្នក
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto">
            ភ្ជាប់ទំនាក់ទំនងរវាងបុគ្គលិកដែលមានសមត្ថភាព
            និងក្រុមហ៊ុនកំពូលៗតាមរយៈប្រព័ន្ធស្វែងរកការងារដ៏ឆ្លាតវៃ និងឆាប់រហ័ស។
          </p>
        </div>

        {/* Mission Card */}
        <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-3xl p-8 sm:p-14 relative overflow-hidden">
          <div className="max-w-3xl relative z-10 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200/70 px-3.5 py-1.5 rounded-xl">
              <Zap className="w-3.5 h-3.5 text-blue-600" /> បេសកកម្មរបស់យើង
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-[1.4]">
              ជួយមនុស្សគ្រប់រូបឱ្យទទួលបានអាជីពការងារដែលពួកគេស្រឡាញ់។
            </h2>
            <p className="text-slate-600 leading-relaxed text-base sm:text-lg font-normal">
              យើងបង្កើតឧបករណ៍ដែលផ្តល់ឱកាសស្មើៗគ្នាសម្រាប់មនុស្សគ្រប់គ្នា។
              មិនថាអ្នកទើបតែចាប់ផ្តើមអាជីព ឬកំពុងស្វែងរកតំណែងដឹកនាំនោះទេ
              ប្រព័ន្ធរបស់យើងនឹងជួយភ្ជាប់អ្នកទៅកាន់គោលដៅដោយរហ័ស និងច្បាស់លាស់។
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
              <div className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />{" "}
                ក្រុមហ៊ុនស្របច្បាប់ ១០០%
              </div>
              <div className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />{" "}
                ការដាក់ពាក្យរហ័សទាន់ចិត្ត
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {[
            {
              label: "ការងារដែលបានបង្ហោះ",
              val: "10K+",
              desc: "ឱកាសការងារថ្មីៗរៀងរាល់ថ្ងៃ",
            },
            {
              label: "ក្រុមហ៊ុនដៃគូ",
              val: "5K+",
              desc: "ក្រុមហ៊ុនជាតិ និងអន្តរជាតិ",
            },
            {
              label: "អ្នកប្រើប្រាស់សកម្ម",
              val: "50K+",
              desc: "អ្នកជំនាញជុំវិញពិភពលោក",
            },
            {
              label: "អត្រាភាពពេញចិត្ត",
              val: "95%",
              desc: "ពីសំណាក់អ្នកស្វែងរកការងារ",
            },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-md hover:border-blue-200 rounded-2xl p-6 sm:p-8 text-center transition-all duration-300 hover:-translate-y-1"
            >
              <div className="text-3xl sm:text-4xl font-black text-blue-600">
                {stat.val}
              </div>
              <div className="text-sm font-bold text-slate-800 mt-3">
                {stat.label}
              </div>
              <div className="text-xs text-slate-400 mt-1 font-medium">{stat.desc}</div>
            </div>
          ))}
        </div>

        {/* Feature Grid */}
        <div className="space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
              ហេតុអ្វីត្រូវជ្រើសរើស ETEC JOB?
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">
              រចនាឡើងយ៉ាងពិសេសដើម្បីធ្វើឱ្យដំណើរការស្វែងរកការងាររបស់អ្នកកាន់តែមានប្រសិទ្ធភាពខ្ពស់។
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-xl hover:border-blue-300 rounded-2xl p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-6">
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed font-normal">
                    {feature.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center text-xs font-bold text-blue-600 gap-1">
                  <span>ស្វែងយល់បន្ថែម</span>{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Founders / Builders Section */}
        <div className="space-y-10 pt-4">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
              លោកគ្រូ និងអ្នកបង្កើតប្រព័ន្ធ
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">
              បុគ្គលិកលក្ខណៈឆ្នើមនៅពីក្រោយការអភិវឌ្ឍន៍ប្រព័ន្ធស្វែងរកការងារដ៏ទំនើបនេះ។
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-md rounded-2xl p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 transition-all"
              >
                <div className="relative shrink-0">
                  <div className="w-28 h-28 rounded-2xl bg-slate-50 border border-slate-200/80 p-1.5 flex items-center justify-center">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-1.5 rounded-xl shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left space-y-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {member.name}
                    </h3>
                    <p className="text-xs font-bold text-blue-600 mt-1 uppercase tracking-wider">
                      {member.role}
                    </p>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed font-normal">
                    {member.bio}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
                    <a
                      href={member.socials.github}
                      className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors"
                      aria-label="Github Profile"
                    >
                      <GithubIcon className="w-4 h-4" />
                    </a>
                    <a
                      href={member.socials.linkedin}
                      className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-600 transition-colors"
                      aria-label="LinkedIn Profile"
                    >
                      <LinkedinIcon className="w-4 h-4" />
                    </a>
                    <a
                      href={member.socials.twitter}
                      className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-sky-500 transition-colors"
                      aria-label="Twitter Profile"
                    >
                      <TwitterIcon className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
