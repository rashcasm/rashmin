import { useEffect, useRef } from "react";
import { GitHubCalendar } from "react-github-calendar";

// GitHub's own dark-mode greens. Empty days are a faint see-through square,
// so the cash photo behind the calendar shows between the commits.
const ramp = ["rgb(255 255 255 / 0.08)", "#0e4429", "#006d32", "#26a641", "#39d353"];

export default function Contributions() {
  const ref = useRef(null);

  // The library renders its own sideways scroller. Once the data is in:
  // let keyboards reach and scroll it, and open it on the latest months,
  // which are the ones worth seeing on a phone.
  useEffect(() => {
    const root = ref.current;
    const setUp = () => {
      const el = root.querySelector(".react-activity-calendar__scroll-container");
      if (!el || el.dataset.ready || !root.querySelector(".react-activity-calendar__count")) return;
      el.dataset.ready = "1";
      el.tabIndex = 0;
      el.setAttribute("role", "region");
      el.setAttribute("aria-label", "Commit graph, scrolls sideways");
      el.scrollLeft = el.scrollWidth;
    };
    const observer = new MutationObserver(setUp);
    observer.observe(root, { childList: true, subtree: true });
    setUp();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="calendar" ref={ref}>
      <GitHubCalendar
        username="rashcasm"
        blockSize={11}
        blockMargin={2}
        blockRadius={0}
        fontSize={12}
        colorScheme="dark"
        theme={{ light: ramp, dark: ramp }}
        showColorLegend={false}
      />
    </div>
  );
}
