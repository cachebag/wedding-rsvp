import { Link } from "react-router-dom";
import { useEvent } from "@/lib/event-context";
import { ts } from "@/lib/i18n";

export default function RsvpClosed() {
  const { event, locale, homePath } = useEvent();
  const isMexico = event === "mexico";
  const l = isMexico ? locale : "en";

  return (
    <section className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className={`font-script text-5xl md:text-6xl ${isMexico ? "text-stone-900" : "text-black"}`}>
        {ts(l, "rsvpClosedTitle")}
      </h1>
      <p className={`mt-6 text-lg leading-relaxed ${isMexico ? "text-stone-600" : "text-neutral-600"}`}>
        {ts(l, "rsvpClosedBody")}
      </p>
      <Link
        to={homePath}
        className={`mt-10 inline-block text-sm tracking-widest uppercase px-12 py-4 rounded-sm text-white transition-colors ${
          isMexico ? "bg-amber-900 hover:bg-amber-800" : "bg-black hover:bg-neutral-800"
        }`}
      >
        {ts(l, "navHome")}
      </Link>
    </section>
  );
}
