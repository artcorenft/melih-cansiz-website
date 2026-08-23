"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import { FaLinkedin } from "react-icons/fa";
import {
  SiInstagram,
  SiSoundcloud,
  SiSpotify,
  SiYoutube,
  SiBandcamp,
} from "react-icons/si";
import { fluidSpring } from "@/lib/motion";
import contactData from "@/data/contact.json";

type Link = { platform: string; url: string };
type Group = { name: string; links: Link[] };

const PLATFORM_ICON: Record<string, ComponentType<{ size?: number }>> = {
  LinkedIn: FaLinkedin,
  Instagram: SiInstagram,
  SoundCloud: SiSoundcloud,
  Spotify: SiSpotify,
  YouTube: SiYoutube,
  Bandcamp: SiBandcamp,
};

function ContactIcon({ platform, url }: Link) {
  const Icon = PLATFORM_ICON[platform];

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={platform}
      className="flex items-center justify-center text-metal-500"
      whileHover={{ scale: 1.22, y: -5, color: "#ffffff" }}
      transition={fluidSpring}
    >
      <Icon size={31} />
    </motion.a>
  );
}

function ContactGroup({ name, links }: Group) {
  // The email link isn't rendered as a clickable icon (a mailto: link
  // assumes a default mail client the visitor may not use) — instead its
  // address is shown as plain, selectable text so visitors can copy it
  // manually. See SYSTEM_UPDATE_PROMPT_21.md Section 2.
  const emailLink = links.find((l) => l.platform === "Email");
  const emailAddress = emailLink?.url.replace(/^mailto:/, "");
  const iconLinks = links.filter((l) => l.platform !== "Email");

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="font-display text-xl font-medium uppercase tracking-[0.15em] text-metal-100 sm:text-2xl">
        {name}
      </h2>
      {emailAddress && (
        <p className="select-text font-mono text-base text-metal-300 sm:text-lg">
          {emailAddress}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-10">
        {iconLinks.map((link) => (
          <ContactIcon key={link.platform} {...link} />
        ))}
      </div>
    </div>
  );
}

export function ContactLinks() {
  const groups = contactData.groups as Group[];
  return (
    <div className="flex flex-col items-center gap-16 sm:gap-20">
      {groups.map((group) => (
        <ContactGroup key={group.name} {...group} />
      ))}
    </div>
  );
}
