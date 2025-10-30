// Bar Chart: Energy Consumption for 55-inch TVs by Screen Type
function createBarChart() {
    const container = d3.select("#bar-chart");
    const containerRect = container.node().getBoundingClientRect();
    const margin = {top: 20, right: 30, bottom: 80, left: 80};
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
    d3.csv("Ex5/Ex5_TV_energy_55inchtv_byScreenType.csv").then(function(data) {
        // Convert strings to numbers
        data.forEach(d => {
            d.mean = +d["Mean(Labelled energy consumption (kWh/year))"];
        });

        // Create scales
        const x = d3.scaleBand()
            .domain(data.map(d => d.Screen_Tech))
            .range([0, width])
            .padding(0.2);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data, d => d.mean)])
            .nice()
            .range([height, 0]);

        // Create color scale
        const color = d3.scaleOrdinal()
            .domain(data.map(d => d.Screen_Tech))
            .range(["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"]);

        // Create axes
        const xAxis = d3.axisBottom(x);
        const yAxis = d3.axisLeft(y);

        g.append("g")
            .attr("class", "x-axis axis")
            .attr("transform", `translate(0,${height})`)
            .call(xAxis)
            .selectAll("text")
            .style("text-anchor", "end")
            .attr("dx", "-.8em")
            .attr("dy", ".15em")
            .attr("transform", "rotate(-45)");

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
            .text("Average Energy Consumption (kWh/year)");

        g.append("text")
            .attr("class", "axis-label")
            .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
            .style("text-anchor", "middle")
            .text("Screen Technology");

        // Create tooltip
        const tooltip = d3.select(".tooltip");

        // Add bars
        g.selectAll(".bar")
            .data(data)
            .enter().append("rect")
            .attr("class", "bar")
            .attr("x", d => x(d.Screen_Tech))
            .attr("width", x.bandwidth())
            .attr("y", height)
            .attr("height", 0)
            .attr("fill", d => color(d.Screen_Tech))
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .attr("opacity", 0.8);
                
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(`${d.Screen_Tech}<br>
                             Avg Energy: ${d.mean.toFixed(1)} kWh/year`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(event, d) {
                d3.select(this)
                    .attr("opacity", 1);
                
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });

        // Animate bars
        g.selectAll(".bar")
            .transition()
            .duration(800)
            .attr("y", d => y(d.mean))
            .attr("height", d => height - y(d.mean));

        // Add value labels on bars
        g.selectAll(".value-label")
            .data(data)
            .enter().append("text")
            .attr("class", "value-label")
            .attr("x", d => x(d.Screen_Tech) + x.bandwidth() / 2)
            .attr("y", d => y(d.mean) - 5)
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .attr("font-weight", "bold")
            .attr("fill", "#333")
            .text(d => d.mean.toFixed(1));

    }).catch(function(error) {
        console.log("Error loading the data: " + error);
    });
}

// Create the bar chart when the page loads
createBarChart();

// Redraw on window resize
window.addEventListener("resize", createBarChart);