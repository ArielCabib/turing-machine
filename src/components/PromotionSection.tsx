// External links (mail, GitHub) are secondary actions: outlined, gray, and
// set apart from the view's own controls by a rule rather than a second card.
const LINK_CLASS =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700";

export default function PromotionSection() {
  return (
    <section
      aria-labelledby="promotion-title"
      className="pt-6 mt-2 border-t text-center border-gray-200 dark:border-gray-700"
    >
      <h2
        id="promotion-title"
        className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2"
      >
        <span aria-hidden="true">🚀 </span>Share Your Creations!
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-prose mx-auto text-pretty">
        Built an interesting Turing machine? Have ideas for new features? I'd
        love to see your creations and hear your suggestions!
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href="mailto:ariel@arielcabib.com?subject=Turing Machine Creation&body=Hi Ariel!%0A%0AI've created an interesting Turing machine and wanted to share it with you.%0A%0A[Attach your machine JSON file here]%0A%0AThanks!"
          className={LINK_CLASS}
        >
          📧 Share Machine
        </a>
        <a
          href="mailto:ariel@arielcabib.com?subject=Feature Suggestion&body=Hi Ariel!%0A%0AI have an idea for a new feature for the Turing Machine Builder:%0A%0A[Describe your feature idea here]%0A%0AThanks!"
          className={LINK_CLASS}
        >
          💡 Suggest Feature
        </a>
        <a
          href="https://github.com/ArielCabib/turing-machine"
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          🔧 Contribute on GitHub
        </a>
      </div>
    </section>
  );
}
