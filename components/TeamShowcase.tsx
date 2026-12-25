"use client";

import Image from "next/image";

type SocialLink = {
  label: string;
  href: string;
  icon: string;
};

type TeamMember = {
  name: string;
  role: string;
  bio: string;
  image: string;
  socials: SocialLink[];
};

const sharedLinks = {
  discord: "https://discord.gg/KEWZHDQq6X",
};

const teamGroups: { title: string; members: TeamMember[] }[] = [
  {
    title: "Dirección",
    members: [
      {
        name: "CeroCee",
        role: "Director",
        image: "/team-cerocee.webp",
        bio:
          "Decide el rumbo de Zentux y de cada programa. Convierte lo que pide la comunidad en prioridades y da el visto bueno a cada versión.",
        socials: [
          { label: "YouTube", href: "https://www.youtube.com/@CeroCee", icon: "/social-yt.webp" },
          { label: "TikTok", href: "https://www.tiktok.com/@cero_cee", icon: "/social-tt.webp" },
          {
            label: "Instagram",
            href: "https://www.instagram.com/cerocee?igsh=MTNxYnoxdHBsMXU5Mw%3D%3D&utm_source=qr",
            icon: "/social-ig.webp",
          },
          { label: "Discord", href: sharedLinks.discord, icon: "/social-dc.webp" },
          {
            label: "Roblox",
            href: "https://www.roblox.com/es/users/492800898/profile",
            icon: "/social-roblox.png",
          },
        ],
      },
      {
        name: "BeltranCee",
        role: "Director",
        image: "/team-polocee.png",
        bio:
          "Organiza el trabajo del equipo, ayuda a definir las prioridades y cuida el crecimiento de Zentux a largo plazo.",
        socials: [
          {
            label: "Roblox",
            href: "https://www.roblox.com/users/10690376642/profile",
            icon: "/social-roblox.png",
          },
        ],
      },
    ],
  },
  {
    title: "Moderación",
    members: [
      {
        name: "DorixmCee",
        role: "Moderador principal",
        image: "/team-dorixm-head-moderator.webp",
        bio:
          "Coordina a los moderadores, ayuda a los clientes y lleva las opiniones de la comunidad al equipo.",
        socials: [
          {
            label: "TikTok",
            href: "https://www.tiktok.com/@dorixm1?_r=1&_t=ZS-97HCteifyK7",
            icon: "/social-tt.webp",
          },
        ],
      },
    ],
  },
];

export default function TeamShowcase() {
  return (
    <>
      <h1 className="z-title">Equipo</h1>
      {teamGroups.map((group) => (
        <section key={group.title} className="z-team">
          <h2>{group.title}</h2>
          <div>
            {group.members.map((member) => (
              <article key={member.name}>
                <Image src={member.image} alt="" width={88} height={88} />
                <div>
                  <h3>{member.name}</h3>
                  <p className="z-note">{member.role}</p>
                  <p>{member.bio}</p>
                  <ul>
                    {member.socials.map((social) => (
                      <li key={social.label}>
                        <a href={social.href} target="_blank" rel="noreferrer" aria-label={`${member.name} en ${social.label}`}>
                          <Image src={social.icon} alt="" width={26} height={26} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
