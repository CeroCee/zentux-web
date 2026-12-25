"use client";

import Image from "next/image";
import { useTexts } from "@/components/site/idioma";
import type { Texts } from "@/lib/textos";

type SocialLink = {
  label: string;
  href: string;
  icon: string;
};

type TeamMember = {
  name: keyof Texts["bios"];
  role: keyof Texts["roles"];
  image: string;
  socials: SocialLink[];
};

const sharedLinks = {
  discord: "https://discord.gg/KEWZHDQq6X",
};

const teamGroups: { title: keyof Texts["groups"]; members: TeamMember[] }[] = [
  {
    title: "direction",
    members: [
      {
        name: "CeroCee",
        role: "director",
        image: "/team-cerocee.webp",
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
        role: "director",
        image: "/team-polocee.png",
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
    title: "moderation",
    members: [
      {
        name: "DorixmCee",
        role: "headModerator",
        image: "/team-dorixm-head-moderator.webp",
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
  const t = useTexts();
  return (
    <>
      <h1 className="z-title">{t.team}</h1>
      {teamGroups.map((group) => (
        <section key={group.title} className="z-team">
          <h2>{t.groups[group.title]}</h2>
          <div>
            {group.members.map((member) => (
              <article key={member.name}>
                <Image src={member.image} alt="" width={88} height={88} />
                <div>
                  <h3>{member.name}</h3>
                  <p className="z-note">{t.roles[member.role]}</p>
                  <p>{t.bios[member.name]}</p>
                  <ul>
                    {member.socials.map((social) => (
                      <li key={social.label}>
                        <a href={social.href} target="_blank" rel="noreferrer" aria-label={t.personOn(member.name, social.label)}>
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
