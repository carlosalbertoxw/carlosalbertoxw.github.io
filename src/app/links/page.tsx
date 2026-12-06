import { Metadata } from "next";
import ExternalIcon from "@/components/ExternalIcon";
import ExternalLink from "@/components/ExternalLink";
import { jobTitle, profiles } from "@/site";

export const metadata: Metadata = {
  title: "Enlaces",
  description: "Conecta conmigo a través de mis redes sociales y plataformas.",
};

// Ícono y color de cada perfil de site.ts. El tipo obliga a declarar todos los perfiles.
const appearance: Record<(typeof profiles)[number]["name"], { icon: string; color: string }> = {
  "Blog Personal": {
    icon: "🌐",
    color: "hover:bg-emerald-50 hover:border-emerald-500 hover:text-emerald-700",
  },
  GitHub: {
    icon: "💻",
    color: "hover:bg-slate-900 hover:text-white",
  },
  YouTube: {
    icon: "📺",
    color: "hover:bg-red-50 hover:border-red-500 hover:text-red-700",
  },
  TikTok: {
    icon: "📱",
    color: "hover:bg-black hover:text-white",
  },
  Instagram: {
    icon: "📸",
    color: "hover:bg-pink-50 hover:border-pink-500 hover:text-pink-700",
  },
  "X (Twitter)": {
    icon: "🐦",
    color: "hover:bg-slate-100 hover:border-slate-800",
  },
  LinkedIn: {
    icon: "💼",
    color: "hover:bg-blue-50 hover:border-blue-700 hover:text-blue-800",
  },
};

export default function Links() {
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center py-16 px-6">
      {/* Perfil */}
      <div className="text-center mb-10">
        <div className="w-24 h-24 bg-indigo-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
          CA
        </div>
        <h1 className="text-2xl font-bold text-slate-800">Carlos Alberto</h1>
        <p className="text-slate-500 text-sm mt-2 font-medium tracking-wide uppercase">{jobTitle}</p>
      </div>

      {/* Botones de Enlaces */}
      <div className="w-full max-w-md space-y-4">
        {profiles.map((link) => (
          <ExternalLink
            key={link.url}
            href={link.url}
            rel="me"
            className={`
              flex items-center justify-between p-4 w-full
              bg-white border-2 border-slate-100 rounded-2xl
              shadow-sm transition-all duration-300 transform hover:-translate-y-1
              text-slate-700 font-semibold group
              ${appearance[link.name].color}
            `}
          >
            <span className="text-xl ml-2" aria-hidden="true">
              {appearance[link.name].icon}
            </span>
            <span className="flex-1 text-center">{link.name}</span>
            <ExternalIcon className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity mr-2" />
          </ExternalLink>
        ))}
      </div>
    </main>
  );
}
