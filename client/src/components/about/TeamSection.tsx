import Image from "next/image";
import { Card } from "@/components/ui/card";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const teamBase = [
  {
    name: "Maya Green",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Noah Bloom",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Lena Moss",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
  },
];

type TeamContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  members: {
    maya: { role: string; bio: string };
    noah: { role: string; bio: string };
    lena: { role: string; bio: string };
  };
};

function buildTeam(content: TeamContent) {
  return [
    { ...teamBase[0], role: content.members.maya.role, bio: content.members.maya.bio },
    { ...teamBase[1], role: content.members.noah.role, bio: content.members.noah.bio },
    { ...teamBase[2], role: content.members.lena.role, bio: content.members.lena.bio },
  ];
}

export default function TeamSection({ content }: { content: TeamContent }) {
  const team = buildTeam(content);

  return (
    <section className="py-16 sm:py-20">
      <SectionHeading
        center
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
      />

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {team.map((member, index) => (
          <Reveal key={member.name} delay={index * 0.08}>
            <Card className="overflow-hidden rounded-2xl border border-black/5">
              <Image src={member.image} alt={member.name} width={600} height={700} className="h-64 w-full object-cover" />
              <div className="p-5">
                <h3 className="text-lg font-bold text-black">{member.name}</h3>
                <p className="mt-1 text-sm font-semibold text-black/60">{member.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-500">{member.bio}</p>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
