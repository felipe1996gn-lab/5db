const DATA_URL =
  "https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/video-game-sales-data.json";

const chartWidth = 960;
const chartHeight = 560;

const svg = d3
  .select("#treemap-svg")
  .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
  .attr("aria-label", "Treemap chart");

const tooltip = d3.select("#tooltip");

const colorScale = d3
  .scaleOrdinal()
  .range([
    "#f28f3b",
    "#c8553d",
    "#7a9e9f",
    "#4c5b5c",
    "#5e548e",
    "#9f86c0",
    "#005f73",
    "#0a9396",
    "#ee9b00",
    "#bb3e03",
    "#7f5539",
    "#386641",
    "#2a9d8f",
    "#457b9d",
    "#6d597a",
    "#ef476f"
  ]);

const formatNumber = d3.format(",");

d3.json(DATA_URL).then((data) => {
  const root = d3
    .hierarchy(data)
    .sum((d) => d.value)
    .sort((a, b) => b.value - a.value);

  d3.treemap().size([chartWidth, chartHeight]).paddingInner(1)(root);

  const categories = root.leaves().map((d) => d.data.category);
  colorScale.domain([...new Set(categories)]);

  const cells = svg
    .selectAll("g")
    .data(root.leaves())
    .join("g")
    .attr("transform", (d) => `translate(${d.x0},${d.y0})`);

  function showTooltip(event, d) {
    tooltip
      .attr("data-value", d.data.value)
      .classed("visible", true)
      .style("left", `${event.pageX + 12}px`)
      .style("top", `${event.pageY - 40}px`)
      .html(
        `<strong>${d.data.name}</strong><br>` +
          `Category: ${d.data.category}<br>` +
          `Value: ${formatNumber(d.data.value)}`
      );
  }

  cells
    .append("rect")
    .attr("class", "tile")
    .attr("data-name", (d) => d.data.name)
    .attr("data-category", (d) => d.data.category)
    .attr("data-value", (d) => d.data.value)
    .attr("fill", (d) => colorScale(d.data.category))
    .attr("width", (d) => d.x1 - d.x0)
    .attr("height", (d) => d.y1 - d.y0)
    .on("mouseover", showTooltip)
    .on("mousemove", showTooltip)
    .on("mouseout", () => {
      tooltip.classed("visible", false);
    });

  cells
    .append("text")
    .attr("class", "tile-label")
    .attr("x", 4)
    .attr("y", 12)
    .selectAll("tspan")
    .data((d) => d.data.name.split(/(?=[A-Z][^A-Z])/g))
    .join("tspan")
    .attr("x", 4)
    .attr("y", (_, i) => 12 + i * 10)
    .text((t) => t);

  drawLegend(colorScale.domain());
});

function drawLegend(categories) {
  const legendSvg = d3.select("#legend");
  const itemSize = 18;
  const itemGap = 12;
  const rowHeight = 30;
  const legendWidth = 960;
  const itemsPerRow = 4;
  const rows = Math.ceil(categories.length / itemsPerRow);
  const legendHeight = rows * rowHeight + 10;

  legendSvg.attr("viewBox", `0 0 ${legendWidth} ${legendHeight}`);

  const legendItems = legendSvg
    .selectAll("g")
    .data(categories)
    .join("g")
    .attr("transform", (_, i) => {
      const col = i % itemsPerRow;
      const row = Math.floor(i / itemsPerRow);
      const x = 12 + col * 228;
      const y = 8 + row * rowHeight;
      return `translate(${x},${y})`;
    });

  legendItems
    .append("rect")
    .attr("class", "legend-item")
    .attr("width", itemSize)
    .attr("height", itemSize)
    .attr("fill", (d) => colorScale(d));

  legendItems
    .append("text")
    .attr("class", "legend-label")
    .attr("x", itemSize + itemGap)
    .attr("y", 13)
    .text((d) => d);
}
