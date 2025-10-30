// Scatter Plot: Energy Consumption vs Star Rating
function createScatterPlot() {
    const container = d3.select("#scatter-plot");
    const containerRect = container.node().getBoundingClientRect();
    const margin = {top: 20, right: 30, bottom: 60, left: 80};
    const width = containerRect.width - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    // Clear any existing content
    container.selectAll("*").remove();

    const svg = container.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Load and process data
    d3.csv("Ex5/Ex5_TV_energy.csv").then(function(data) {
        // Convert strings to numbers
        data.forEach(d => {
            d.energy_consumpt = +d.energy_consumpt;
            d.star2 = +d.star2;
        });

        // Create scales
        const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d.star2))
            .nice()
            .range([0, width]);

        const y = d3.scaleLinear()
            .domain(d3.extent(data, d => d.energy_consumpt))
            .nice()
            .range([height, 0]);

        // Color scale for screen technologies
        const colorScale = d3.scaleOrdinal()
            .domain(["LCD", "LCD (LED)", "OLED"])
            .range(["#1f77b4", "#ff7f0e", "#2ca02c"]);

        // Create axes
        const xAxis = d3.axisBottom(x);
        const yAxis = d3.axisLeft(y);

        g.append("g")
            .attr("class", "x-axis axis")
            .attr("transform", `translate(0,${height})`)
            .call(xAxis);

        g.append("g")
            .attr("class", "y-axis axis")
            .call(yAxis);

        // Add axis labels
        g.append("text")
            .attr("class", "axis-label")
            .attr("transform", "rotate(-90)")
            .attr("y", 0 - margin.left)
            .attr("x", 0 - (height / 2))
            .attr("dy", "1em")
            .style("text-anchor", "middle")
            .text("Energy Consumption (kWh/year)");

        g.append("text")
            .attr("class", "axis-label")
            .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
            .style("text-anchor", "middle")
            .text("Star Rating");

        // Create tooltip
        const tooltip = d3.select(".tooltip");

        // Add dots
        g.selectAll(".dot")
            .data(data)
            .enter().append("circle")
            .attr("class", "dot")
            .attr("cx", d => x(d.star2))
            .attr("cy", d => y(d.energy_consumpt))
            .attr("r", 4)
            .attr("fill", d => colorScale(d.screen_tech))
            .attr("opacity", 0.7)
            .on("mouseover", function(event, d) {
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(`Brand: ${d.brand}<br>
                             Screen Tech: ${d.screen_tech}<br>
                             Size: ${d.screensize}"<br>
                             Energy: ${d.energy_consumpt} kWh/year<br>
                             Stars: ${d.star2}`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(d) {
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });

        // Add legend
        const legend = g.append("g")
            .attr("font-family", "Arial, sans-serif")
            .attr("font-size", 12)
            .attr("text-anchor", "start")
            .selectAll("g")
            .data(["LCD", "LCD (LED)", "OLED"])
            .enter().append("g")
            .attr("transform", (d, i) => `translate(${width - 100},${i * 20})`);

        legend.append("rect")
            .attr("x", 0)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", colorScale);

        legend.append("text")
            .attr("x", 20)
            .attr("y", 9.5)
            .attr("dy", "0.32em")
            .text(d => d);

    }).catch(function(error) {
        console.log("Error loading the data: " + error);
    });
}

// Create the scatter plot when the page loads
createScatterPlot();

// Redraw on window resize
window.addEventListener("resize", createScatterPlot);