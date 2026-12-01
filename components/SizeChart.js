// Placeholder measurements (cm). Replace with the real chart.
const ROWS = [["S", 52, 68], ["M", 55, 70], ["L", 58, 72], ["XL", 61, 74], ["XXL", 64, 76]];
export default function SizeChart() {
  return (
    <details className="chart">
      <summary>Size chart</summary>
      <table>
        <thead><tr><th>Size</th><th>Chest (cm)</th><th>Length (cm)</th></tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
      </table>
    </details>
  );
}
