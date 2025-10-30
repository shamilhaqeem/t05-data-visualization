// Donut Chart: Energy Consumption by Screen Technology
function createDonutChart() {
    const container = d3.select("#donut-chart");
    const containerRect = container.node().getBoundingClientRect();
    const width = containerRect.width;
    const height = 400;
    const margin = 40;

    // Clear any existing content
    container.selectAll("*").remove();

    const svg = container.append("svg")
        .attr("width", width)
        .attr("height", height);

    const radius = Math.min(width, height) / 2 - margin;
    const g = svg.append("g")
        .attr("transform", `translate(${width / 2},${height / 2})`);

    // Load and process data
    d3.csv("Ex5/Ex5_TV_energy_Allsizes_byScreenType.csv").then(function(data) {
        // Convert strings to numbers
        data.forEach(d => {
            d.mean = +d["Mean(Labelled energy consumption (kWh/year))"];
        });

        // Create color scale
        const color = d3.scaleOrdinal()
            .domain(data.map(d => d.Screen_Tech))
            .range(["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"]);

        // Create pie generator
        const pie = d3.pie()
            .value(d => d.mean)
            .sort(null);

        // Create arc generator
        const arc = d3.arc()
            .innerRadius(radius * 0.4)
            .outerRadius(radius);

        const arcHover = d3.arc()
            .innerRadius(radius * 0.4)
            .outerRadius(radius * 1.1);

        // Create tooltip
        const tooltip = d3.select(".tooltip");

        // Create arcs
        const arcs = g.selectAll(".arc")
            .data(pie(data))
            .enter().append("g")
            .attr("class", "arc");

        arcs.append("path")
            .attr("d", arc)
            .attr("fill", d => color(d.data.Screen_Tech))
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("d", arcHover);
                
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(`${d.data.Screen_Tech}<br>
                             Avg Energy: ${d.data.mean.toFixed(1)} kWh/year`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("d", arc);
                
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });

        // Add labels
        arcs.append("text")
            .attr("transform", d => `translate(${arc.centroid(d)})`)
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .attr("fill", "white")
            .attr("font-weight", "bold")
            .text(d => {
                const percentage = ((d.endAngle - d.startAngle) / (2 * Math.PI) * 100).toFixed(1);
                return percentage > 5 ? percentage + "%" : "";
            });

        // Add legend
        const legend = svg.append("g")
            .attr("font-family", "Arial, sans-serif")
            .attr("font-size", 12)
            .attr("text-anchor", "start")
            .selectAll("g")
            .data(data)
            .enter().append("g")
            .attr("transform", (d, i) => `translate(20,${20 + i * 20})`);

        legend.append("rect")
            .attr("x", 0)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", d => color(d.Screen_Tech));

        legend.append("text")
            .attr("x", 20)
            .attr("y", 9.5)
            .attr("dy", "0.32em")
            .text(d => `${d.Screen_Tech} (${d.mean.toFixed(1)} kWh/year)`);

    }).catch(function(error) {
        console.log("Error loading the data: " + error);
    });
}

// Create the donut chart when the page loads
createDonutChart();

// Redraw on window resize
window.addEventListener("resize", createDonutChart);