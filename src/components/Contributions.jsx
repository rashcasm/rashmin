import { GitHubCalendar } from "react-github-calendar";

// GitHub's own dark-mode greens. Empty days are a faint see-through square,
// so the cash photo behind the calendar shows between the commits.
const ramp = ["rgb(255 255 255 / 0.08)", "#0e4429", "#006d32", "#26a641", "#39d353"];

export default function Contributions() {
  return (
    <div className="calendar">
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
