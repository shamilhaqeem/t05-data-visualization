// Line Chart: Spot Power Prices 1998-2024
function createLineChart() {
    const container = d3.select("#line-chart");
    const containerRect = container.node().getBoundingClientRect();
    const margin = {top: 20, right: 120, bottom: 60, left: 80};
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
    d3.csv("Ex5/Ex5_ARE_Spot_Prices.csv").then(function(data) {
        // Convert strings to numbers and handle missing values
        data.forEach(d => {
            d.Year = +d.Year;
            d["Queensland ($ per megawatt hour)"] = d["Queensland ($ per megawatt hour)"] ? +d["Queensland ($ per megawatt hour)"] : null;
            d["New South Wales ($ per megawatt hour)"] = d["New South Wales ($ per megawatt hour)"] ? +d["New South Wales ($ per megawatt hour)"] : null;
            d["Victoria ($ per megawatt hour)"] = d["Victoria ($ per megawatt hour)"] ? +d["Victoria ($ per megawatt hour)"] : null;
            d["South Australia ($ per megawatt hour)"] = d["South Australia ($ per megawatt hour)"] ? +d["South Australia ($ per megawatt hour)"] : null;
            d["Tasmania ($ per megawatt hour)"] = d["Tasmania ($ per megawatt hour)"] ? +d["Tasmania ($ per megawatt hour)"] : null;
            d["Snowy ($ per megawatt hour)"] = d["Snowy ($ per megawatt hour)"] ? +d["Snowy ($ per megawatt hour)"] : null;
            d["Average Price (notTas-Snowy)"] = d["Average Price (notTas-Snowy)"] ? +d["Average Price (notTas-Snowy)"] : null;
        });

        // Define the states to plot
        const states = [
            {key: "Queensland ($ per megawatt hour)", name: "Queensland", color: "#1f77b4"},
            {key: "New South Wales ($ per megawatt hour)", name: "New South Wales", color: "#ff7f0e"},
            {key: "Victoria ($ per megawatt hour)", name: "Victoria", color: "#2ca02c"},
            {key: "South Australia ($ per megawatt hour)", name: "South Australia", color: "#d62728"},
            {key: "Tasmania ($ per megawatt hour)", name: "Tasmania", color: "#9467bd"},
            {key: "Average Price (notTas-Snowy)", name: "Average", color: "#000000", strokeDasharray: "5,5"}
        ];

        // Create scales
        const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d.Year))
            .range([0, width]);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data, d => Math.max(
                d["Queensland ($ per megawatt hour)"] || 0,
                d["New South Wales ($ per megawatt hour)"] || 0,
                d["Victoria ($ per megawatt hour)"] || 0,
                d["South Australia ($ per megawatt hour)"] || 0,
                d["Tasmania ($ per megawatt hour)"] || 0,
                d["Average Price (notTas-Snowy)"] || 0
            ))])
            .nice()
            .range([height, 0]);

        // Create axes
        const xAxis = d3.axisBottom(x).tickFormat(d3.format("d"));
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
            .text("Price ($ per megawatt hour)");

        g.append("text")
            .attr("class", "axis-label")
            .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
            .style("text-anchor", "middle")
            .text("Year");

        // Create line generator
        const line = d3.line()
            .x(d => x(d.Year))
            .y(d => y(d.value))
            .defined(d => d.value !== null);

        // Create tooltip
        const tooltip = d3.select(".tooltip");

        // Draw lines for each state
        states.forEach(state => {
            const lineData = data.map(d => ({
                Year: d.Year,
                value: d[state.key]
            }));

            // Draw the line
            g.append("path")
                .datum(lineData)
                .attr("fill", "none")
                .attr("stroke", state.color)
                .attr("stroke-width", state.name === "Average" ? 3 : 2)
                .attr("stroke-dasharray", state.strokeDasharray || "none")
                .attr("d", line)
                .style("opacity", 0)
                .transition()
                .duration(1000)
                .style("opacity", 1);

            // Add dots for data points
            g.selectAll(`.dot-${state.name.replace(/\s+/g, '-')}`)
                .data(lineData.filter(d => d.value !== null))
                .enter().append("circle")
                .attr("class", `dot-${state.name.replace(/\s+/g, '-')}`)
                .attr("cx", d => x(d.Year))
                .attr("cy", d => y(d.value))
                .attr("r", 3)
                .attr("fill", state.color)
                .on("mouseover", function(event, d) {
                    d3.select(this)
                        .attr("r", 5);
                    
                    tooltip.transition()
                        .duration(200)
                        .style("opacity", .9);
                    tooltip.html(`${state.name}<br>
                                 Year: ${d.Year}<br>
                                 Price: $${d.value.toFixed(2)}/MWh`)
                        .style("left", (event.pageX + 10) + "px")
                        .style("top", (event.pageY - 28) + "px");
                })
                .on("mouseout", function(event, d) {
                    d3.select(this)
                        .attr("r", 3);
                    
                    tooltip.transition()
                        .duration(500)
                        .style("opacity", 0);
                });
        });

        // Add legend
        const legend = g.append("g")
            .attr("font-family", "Arial, sans-serif")
            .attr("font-size", 12)
            .attr("text-anchor", "start")
            .selectAll("g")
            .data(states)
            .enter().append("g")
            .attr("transform", (d, i) => `translate(${width - 100},${i * 20})`);

        legend.append("line")
            .attr("x1", 0)
            .attr("x2", 20)
            .attr("y1", 9.5)
            .attr("y2", 9.5)
            .attr("stroke", d => d.color)
            .attr("stroke-width", d => d.name === "Average" ? 3 : 2)
            .attr("stroke-dasharray", d => d.strokeDasharray || "none");

        legend.append("text")
            .attr("x", 25)
            .attr("y", 9.5)
            .attr("dy", "0.32em")
            .text(d => d.name);

    }).catch(function(error) {
        console.log("Error loading the data: " + error);
    });
}

// Create the line chart when the page loads
createLineChart();

// Redraw on window resize
window.addEventListener("resize", createLineChart);