import { ExperienceChrome } from "@/components/world/ExperienceChrome";
import { ContactLinks } from "@/components/ContactLinks";
import { PageFade } from "@/components/PageFade";

export default function ContactPage() {
  return (
    <PageFade>
      <div className="relative flex min-h-dvh items-center justify-center px-6 py-32">
        <ExperienceChrome />
        <ContactLinks />
      </div>
    </PageFade>
  );
}
