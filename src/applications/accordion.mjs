/**
 * @typedef {object} AccordionConfiguration
 * @property {string} headingSelector    CSS selector for accordion headers.
 * @property {string} contentSelector    CSS selector for accordion content (inside heading or its parent).
 * @property {boolean} [collapseOthers]  Collapse other sections when one is opened.
 * @property {boolean} [startCollapsed]  If `true`, all sections start collapsed.
 * @property {boolean} [startExpanded]   If `true`, all sections start expanded. Overrides `startCollapsed`.
 */

/**
 * A class responsible for augmenting markup with an accordion effect.
 * @param {AccordionConfiguration} config  Configuration options.
 */
export default class Accordion {
  /**
   * Configuration options.
   * @type {AccordionConfiguration}
   */
  #config;

  /**
   * A mapping of heading elements to content elements.
   * @type {Map<HTMLElement, HTMLElement>}
   */
  #sections = new Map();

  /**
   * Record the state of collapsed sections.
   * @type {boolean[]}
   */
  #collapsed;

  /** @param {AccordionConfiguration} config */
  constructor(config) {
    this.#config = config;
  }

  get headingSelector() {
    return this.#config.headingSelector;
  }
  get contentSelector() {
    return this.#config.contentSelector;
  }
  get startCollapsed() {
    return this.#config.startCollapsed;
  }
  get startExpanded() {
    return this.#config.startExpanded;
  }

  /* -------------------------------------------- */

  /**
   * Augment the given markup with an accordion effect.
   * @param {HTMLElement} root  The root HTML node.
   */
  bind(root) {
    const firstBind = this.#sections.size === 0;

    this.#sections.clear();
    if (firstBind) this.#collapsed = [];

    let index = 0;
    for (const heading of root.querySelectorAll(this.headingSelector)) {
      const content =
        heading.querySelector(this.contentSelector) ??
        heading.parentElement.querySelector(this.contentSelector);

      if (!content) continue;

      this.#sections.set(heading, content);

      const isCollapsed = firstBind
        ? this.startExpanded
          ? false
          : this.startCollapsed || index > 0
        : Boolean(this.#collapsed[index]);

      if (firstBind) this.#collapsed.push(isCollapsed);

      heading.classList.add("accordion-heading");
      content.classList.add("accordion-content");
      this.#setSectionState(heading, content, isCollapsed, false);

      heading.addEventListener("click", this.#onClickHeading);
      index++;
    }
  }

  /* -------------------------------------------- */

  /** @param {PointerEvent} event */
  #onClickHeading = (event) => {
    if (event.target.closest("a")) return;

    const heading = event.currentTarget;
    const content = this.#sections.get(heading);
    if (!content) return;

    event.preventDefault();
    const shouldCollapse = !this.#isCollapsed(heading);

    if (!shouldCollapse && this.#config.collapseOthers) {
      for (const [otherHeading, otherContent] of this.#sections) {
        if (otherHeading !== heading && !this.#isCollapsed(otherHeading)) {
          this.#setSectionState(otherHeading, otherContent, true);
        }
      }
    }

    this.#setSectionState(heading, content, shouldCollapse);
  };

  /**
   * Unified helper to expand or collapse a section, optionally animating it.
   * @param {HTMLElement} heading
   * @param {HTMLElement} content
   * @param {boolean} collapse
   * @param {boolean} [animate=true]
   */
  #setSectionState(heading, content, collapse, animate = true) {
    heading.parentElement.classList.toggle("collapsed", collapse);
    animejs.utils.remove(content);

    const icon = heading.querySelector(".accordion-icon");
    if (icon) animejs.utils.remove(icon);

    if (!animate) {
      animejs.utils.set(content, {
        height: collapse ? 0 : "auto",
        overflow: "hidden",
      });
      if (icon)
        animejs.utils.set(icon, {
          rotate: collapse ? -90 : 0,
          opacity: collapse ? 0.5 : 1,
          scale: collapse ? 1 : 1.2,
        });
      return;
    }

    content.style.overflow = "hidden";
    if (collapse) {
      animejs.utils.set(content, { height: content.offsetHeight });
      animejs.animate(content, {
        height: 0,
        duration: 500,
        easing: "easeOutQuad",
      });
    } else {
      animejs.animate(content, {
        height: [content.offsetHeight, content.scrollHeight],
        duration: 500,
        easing: "easeOutQuad",
        complete: () => {
          content.style.height = "auto";
        },
      });
    }
    if (icon) {
      animejs.animate(icon, {
        rotate: collapse ? -90 : 0,
        opacity: collapse ? 0.5 : 1,
        scale: collapse ? 1 : 1.2,
        duration: 500,
        easing: "easeOutQuad",
      });
    }
  }

  /** @param {HTMLElement} heading */
  #isCollapsed(heading) {
    return heading.parentElement.classList.contains("collapsed");
  }

  /** Save the current collapsed states. */
  _saveCollapsedState() {
    this.#collapsed = Array.from(this.#sections.keys(), (h) =>
      this.#isCollapsed(h),
    );
  }
}
