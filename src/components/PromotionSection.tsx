// The page's closing note, like the end matter of a chapter: a rule, a
// first-person line, and three plain links.
const SHARE_HREF =
  "mailto:ariel@arielcabib.com?subject=Turing Machine Creation&body=Hi Ariel!%0A%0AI've created an interesting Turing machine and wanted to share it with you.%0A%0A[Attach your machine JSON file here]%0A%0AThanks!";
const SUGGEST_HREF =
  "mailto:ariel@arielcabib.com?subject=Feature Suggestion&body=Hi Ariel!%0A%0AI have an idea for a new feature for the Turing Machine Builder:%0A%0A[Describe your feature idea here]%0A%0AThanks!";

export default function PromotionSection() {
  return (
    <footer
      aria-labelledby="promotion-title"
      className="mt-16 border-t border-[var(--rule-faint)] pt-6 pb-12"
    >
      <h2 id="promotion-title" className="small-caps font-semibold">
        Share your creations
      </h2>
      <p className="caption mt-1 max-w-[62ch] text-pretty">
        Built an interesting Turing machine? Have ideas for new features? I'd
        love to see your creations and hear your suggestions.
      </p>
      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <a className="link" href={SHARE_HREF}>
          Share a machine
        </a>
        <a className="link" href={SUGGEST_HREF}>
          Suggest a feature
        </a>
        <a
          className="link"
          href="https://github.com/ArielCabib/turing-machine"
          target="_blank"
          rel="noopener noreferrer"
        >
          Contribute on GitHub
        </a>
      </p>
    </footer>
  );
}
