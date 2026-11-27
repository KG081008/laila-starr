const passages = [
  "As Death leaves her office, a handbook promises an “extraordinary life after godhood” (V, ch. 1). The cheerful adjective sounds like a recruitment pitch. Its promise of distinction is oddly cruel at the moment the institution makes its employee interchangeable.",
  "Before Bardhan disappears from his daily life, he asks the boy, “Don’t forget me, eh, Darius?” (V, ch. 2). The small tag “eh” leaves space for an answer. Remembering begins as a request one person can make of another, across a difference in class that the child has only begun to understand.",
  "At a party, Laila tells a listener that the point of life is “to be smoked” (V, ch. 3). The passive verb gives the smoker agency and the cigarette a fate. Yet the cigarette gains the power to tell the scene, reversing the apparent hierarchy between the person who acts and the thing acted upon.",
];
const topics = [
  "About the book",
  "Themes",
  "Characters & time",
  "Symbols & visual art",
  "The immortality experiment",
  "Written analysis",
  "Quotation archive",
  "My personal review",
  "Peer review",
  "Works cited & credits",
  "External reception",
];
function studyPage(i) {
  const a = document.querySelector("#article");
  a.replaceChildren();
  function el(t, s) {
    let n = document.createElement(t);
    n.textContent = s;
    a.append(n);
    return n;
  }
  function field(k, label) {
    let l = el("label", label),
      n = el("textarea", "");
    n.id = "field-" + k;
    l.htmlFor = n.id;
    try {
      n.value =
        localStorage.getItem("laila-" + k) ??
        (k === "authorEssay" ? publishedEssay : "");
    } catch {}
    n.oninput = () => {
      try {
        localStorage.setItem("laila-" + k, n.value);
        n.dataset.saved = "yes";
      } catch {
        n.dataset.saved = "no";
      }
    };
    return n;
  }
  if (i === 0) {
    el("h3", "The Many Deaths of Laila Starr");
    el(
      "p",
      "The Many Deaths of Laila Starr is a five-issue graphic novel written by Ram V and illustrated by Filipe Andrade. In Mumbai, Death takes mortal form as Laila Starr when a child is born who may one day make her office obsolete.",
    );
    el(
      "p",
      "Nine interpretive tableaux follow five chapters. Select the marked object on each spread to read its close reading. The paper models are original visual interpretations.",
    );
    let img = el("img", "");
    img.src = "assets/concept.webp";
    img.alt =
      "Concept painting of Laila beside an open paper hospital in Mumbai";
    img.style.width = "100%";
  }
  if (i === 1) {
    [
      "Mortality|The hospital puts a mortal body where an office used to be. Vulnerability changes what Laila can know.",
      "Immortality|The prospect of endless life looks different from a divine office and from a hospital bed. Whose perspective makes the promise appealing?",
      "Grief|A doorway frames the encounter between Laila and the bereaved Darius. His son’s arrival changes who is listening.",
      "Time|The jumps between encounters ask a reader to infer years of experience from the changes in a face.",
      "Acceptance|Letting another person choose an ending requires a kind of attention that authority alone cannot supply.",
    ].forEach((s) => {
      let [h, p] = s.split("|");
      el("h3", h);
      el("p", p);
    });
  }
  if (i === 2) {
    el("h3", "Laila, Darius, and Pran");
    el(
      "p",
      "Laila moves from a position of institutional certainty into a body that can be harmed. Darius ages between her visits. The changing distance between them supplies a measure of lived time. Pran’s relationship to life places Laila’s former office inside a larger cycle.",
    );
    chapters.forEach((c, j) =>
      el("p", j + 1 + ". " + c.title + " — " + c.line),
    );
  }
  if (i === 3) {
    chapters.forEach((c, i) => {
      let b = el("button", c.object + " · " + c.lens);
      b.className = "pin";
      b.onclick = () => {
        $("#study").close();
        go(i);
        reader(i);
      };
    });
  }
  if (i === 4) {
    el("h3", "Would you keep the afternoon?");
    el(
      "p",
      "Imagine that you can preserve one afternoon forever. What happens to its value when it no longer has an ending?",
    );
    for (const [label, reply] of [
      [
        "Keep it",
        "Consider who else shares that afternoon. Could they choose to leave?",
      ],
      [
        "Let it pass",
        "What could you carry forward without preserving the moment itself?",
      ],
    ]) {
      let b = el("button", label);
      b.className = "gold";
      b.onclick = () => {
        document.querySelector("#answer").textContent = reply;
      };
    }
    el("p", "").id = "answer";
  }
  if (i === 5) {
    el("h3", "My written analysis");
    el(
      "p",
      "Write your independent analysis here. Export a text copy to move it between browsers or devices.",
    );
    const draft = field("authorEssay", "Your draft");
    draft.rows = 12;
    const status = el("small", "");
    const update = () => {
      let words = draft.value.trim().split(/\s+/).filter(Boolean).length;
      status.textContent =
        words +
        " words · " +
        (draft.dataset.saved === "no"
          ? "Browser storage unavailable. Export to keep a copy."
          : "Saved in this browser");
    };
    draft.addEventListener("input", update);
    update();
    const save = el("button", "Download my draft (.txt)");
    save.className = "gold";
    function download(name, content) {
      const url = URL.createObjectURL(
        new Blob([content], { type: "text/plain;charset=utf-8" }),
      );
      let link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    save.onclick = () => download("My-Laila-Starr-Analysis.txt", draft.value);
    const exportSite = el("button", "Export essay for the website");
    exportSite.className = "textbtn";
    exportSite.onclick = () =>
      download(
        "my-essay.js",
        "const publishedEssay = " + JSON.stringify(draft.value) + ";\n",
      );
    el(
      "small",
      "To include your writing in the shared site, replace my-essay.js beside index.html with the exported file.",
    );
    const print = el("button", "Print / save my writing as PDF");
    print.className = "textbtn";
    print.onclick = () => {
      document.querySelector("#printEssay")?.remove();
      const page = document.createElement("section");
      page.id = "printEssay";
      for (const paragraph of draft.value.split(/\n+/)) {
        const line = document.createElement("p");
        line.textContent = paragraph;
        page.append(line);
      }
      document.body.append(page);
      window.print();
    };
  }
  if (i === 6) {
    el(
      "p",
      "Add the exact words from your copy, identify the chapter, and explain the language. Entries are saved in this browser.",
    );
    for (let j = 1; j <= 3; j++) {
      el("p", passages[j - 1]);
      field("quote" + j, "Passage " + j + " · Your edition notes");
    }
  }
  function reviewSources(details){for(const r of reviews){el("h3",r.author);if(details)el("p",r.text);el("p",r.title+" · "+r.outlet+" · "+r.date);const l=el("a","Read the original ↗");l.href=r.url;l.target="_blank";l.rel="noopener noreferrer"}}
  if(i===10)reviewSources(true);
  if (i === 7 || i === 8)
    field(
      i === 7 ? "review" : "peer",
      i === 7
        ? "My reading experience and evaluation"
        : "Reader feedback and revisions",
    );
  if (i === 7) {
    field("rating", "My rating and rationale (optional, out of 10)");
  }
  if (i === 9) {
    el(
      "p",
      "V, Ram. The Many Deaths of Laila Starr. Illustrated by Filipe Andrade, BOOM! Studios, 2022.",
    );
    el(
      "p",
      "James Gu · ENGL C1000 · De Anza College. All nine tableaux are original simulations. The concept painting and paper-puppet textures were generated for this project.",
    );
    el("h3","Notes at the back");el("p","The three reception files in the first spread paraphrase the following writers. The additional stage props and their interpretations were created for this adaptation.");reviewSources(false);
    el("h3","Music");el("p","After the Last Page · original instrumental miniature for this edition. Soft keys and sustained low notes, synthesized and recorded for offline playback.");
  }
}
