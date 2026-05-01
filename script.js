let cars = [];
let primaryCar = null;
let opponentCar = null;


d3.csv("data/cars_clean.csv").then(data => {
    data.forEach(d => {
        d.horsepower = +d.horsepower;
        d.top_speed = +d.top_speed;
        d.zero_to_100 = +d.zero_to_100;
        d.torque = +d.torque;
        d.price = +d.price;
    });

    cars = data;

    populateDropdown("primaryCar", cars);
    populateDropdown("opponentCar", cars);

    populateDropdown("racePrimaryCar", cars);
    setupSearch("racePrimarySearch", "racePrimaryCar", cars);

    primaryCar = cars.find(d => d.car === d3.select("#primaryCar").property("value"));

    setDropdownByPartialName("opponentCar", "COROLLA");
    opponentCar = cars.find(d => d.car === d3.select("#opponentCar").property("value"));

    setupSearch("primarySearch", "primaryCar", cars);
    setupSearch("opponentSearch", "opponentCar", cars);

    setupSearch("compareSearch1", "compareCar1", cars);
    setupSearch("compareSearch2", "compareCar2", cars);

    populateDropdown("compareCar1", cars);
    populateDropdown("compareCar2", cars);

    setDropdownByPartialName("compareCar1", "812 GTS");
    setDropdownByPartialName("compareCar2", "COROLLA");

    d3.select("#racePrimaryLabel")
        .text(`Primary car: ${primaryCar.company} ${primaryCar.car}`);

    drawSpeedometer(0);

    d3.select("#primaryCar").on("change", function () {
        const selectedCarName = this.value;
        primaryCar = cars.find(d => d.car === selectedCarName);

        drawSpeedometer(0);
        d3.select("#timer").text("0.00s");

        d3.select("#raceTitle")
            .text(`${primaryCar.car} vs ${opponentCar.car}`);
        
        d3.select("#racePrimaryLabel")
            .text(`Primary car: ${primaryCar.company} ${primaryCar.car}`);
        
        d3.select("#racePrimaryCar").property("value", primaryCar.car);
        drawRaceTrack();
        drawComparisonChart();
    });

    d3.select("#launchBtn").on("click", () => {
        launchSpeedometer(primaryCar);
    });

    drawRaceTrack();

    d3.select("#opponentCar").on("change", function () {
        const selectedCarName = this.value;
        opponentCar = cars.find(d => d.car === selectedCarName);

        d3.select("#raceTitle")
            .text(`${primaryCar.car} vs ${opponentCar.car}`);
        
        drawRaceTrack();
    });

    d3.select("#raceTitle")
        .text(`${primaryCar.car} vs ${opponentCar.car}`);

    d3.select("#raceBtn").on("click", () => {
        console.log("Race clicked", primaryCar, opponentCar);
        startRace();
    });

    drawComparisonChart();

    d3.select("#compareCar1").on("change", drawComparisonChart);
    d3.select("#compareCar2").on("change", drawComparisonChart);

    console.log(cars);
    console.log("First car price:", cars[0].price);
    console.log("Columns:", Object.keys(cars[0]));
});

function setDropdownByPartialName(selectId, searchName) {
  const match = cars.find(d =>
    `${d.company} ${d.car}`.toLowerCase().includes(searchName.toLowerCase())
  );

  if (match) {
    d3.select(`#${selectId}`).property("value", match.car);
  }
}

function populateDropdown(selectId, data) {
    const select = d3.select(`#${selectId}`);

    const sorted = [...data].sort((a, b) =>
        `${a.company} ${a.car}`.localeCompare(`${b.company} ${b.car}`)
    );

    select.selectAll("option").remove();

    select.selectAll("option")
        .data(sorted)
        .enter()
        .append("option")
        .attr("value", d => d.car)
        .text(d => `${d.company} ${d.car}`);
}

function setupSearch (inputId, selectId, data) {
    const input = d3.select(`#${inputId}`);

    input.on("input", function () {
        const searchText = this.value.toLowerCase();

        const filtered = data.filter(d =>
            `${d.company} ${d.car}`.toLowerCase().includes(searchText)
        );

        populateDropdown(selectId, filtered);
    });
}

function drawSpeedometer(speed = 0) {
    const svg = d3.select("#speedometer");
    svg.selectAll("*").remove();

    const width = 400;
    const height = 260;
    const cx = width /2;
    const cy = 210;
    const radius = 150;

    const angleScale = d3.scaleLinear()
        .domain([0, 100])
        .range([-Math.PI, 0]);

    const arc = d3.arc()
        .innerRadius(120)
        .outerRadius(145)
        .startAngle(-Math.PI / 2)
        .endAngle(Math.PI / 2);

    const g = svg.append("g")
        .attr("transform", `translate(${cx}, ${cy})`);

    g.append("path")
        .attr("d", arc)
        .attr("fill", "#333");
    

    const ticks = [0, 15, 30, 45, 60, 75, 90, 100];

    ticks.forEach(t => {
        const tickAngle = angleScale(t);

        const inner = 105;
        const outer = 120;

        g.append("line")
            .attr("x1", inner * Math.cos(tickAngle))
            .attr("y1", inner * Math.sin(tickAngle))
            .attr("x2", outer * Math.cos(tickAngle))
            .attr("y2", outer * Math.sin(tickAngle))
            .attr("stroke", "#ffcc00")
            .attr("stroke-width", 2);

        const labelRadius = 85;

        g.append("text")
            .attr("x", labelRadius * Math.cos(tickAngle))
            .attr("y", labelRadius * Math.sin(tickAngle))
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .text(t)
            .attr("fill", "#ffcc00")  // yellow;
});

    const angle = angleScale(speed);
    const needleLength = 115;

// black outline needle
    g.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", needleLength * Math.cos(angle))
        .attr("y2", needleLength * Math.sin(angle))
        .attr("stroke", "black")
        .attr("stroke-width", 8)
        .attr("stroke-linecap", "round");

// red needle
    g.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", needleLength * Math.cos(angle))
        .attr("y2", needleLength * Math.sin(angle))
        .attr("stroke", "red")
        .attr("stroke-width", 4)
        .attr("stroke-linecap", "round");
}

function launchSpeedometer(car) {
    const duration = car.zero_to_100 * 1000;
    const startTime = Date.now();

    const timer = d3.timer(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const currentSpeed = progress * 100;
        drawSpeedometer(currentSpeed);

        d3.select('#timer').text(`${(elapsed / 1000).toFixed(2)}s`);

        if (progress >= 1) {
            d3.select("#timer").text(`${car.zero_to_100.toFixed(2)}s`);
            timer.stop();
        }
    });
}

function drawRaceTrack() {
    const svg = d3.select("#raceChart");
    svg.selectAll("*").remove();

    const width = 500;
    const startX = 60;
    const finishX = 440;

    svg.append("line")
        .attr("x1", startX)
        .attr("y1", 90)
        .attr("x2", finishX)
        .attr("y2", 90)
        .attr("stroke", "#444")
        .attr("stroke-width", 8);

    svg.append("line")
        .attr("x1", startX)
        .attr("y1", 170)
        .attr("x2", finishX)
        .attr("y2", 170)
        .attr("stroke", "#ccc")
        .attr("stroke-width", 8);

    const squareSize = 10;
    const finishTop = 50;
    const finishBottom = 210;

    for (let y = finishTop; y < finishBottom; y += squareSize) {
        for (let x = finishX - 10; x < finishX + 10; x += squareSize) {
            const isBlack = ((x + y) / squareSize) % 2 === 0;

            svg.append("rect")
            .attr("x", x)
            .attr("y", y)
            .attr("width", squareSize)
            .attr("height", squareSize)
            .attr("fill", isBlack ? "black" : "white")
            .attr("stroke", "black")
            .attr("stroke-width", 0.2);
  }
}

    svg.append("text")
        .attr("x", finishX)
        .attr("y", 35)
        .attr("text-anchor", "middle")
        .text("100 km/h")
        .attr("fill", "#ffcc00");

    svg.append("text")
        .attr("id", "primaryRacer")
        .attr("x", startX)
        .attr("y", 82)
        .attr("text-anchor", "middle")
        .attr("font-size", "28px")
        .attr("transform", `translate(${startX * 2}, 0) scale(-1, 1)`)
        .text("🏎️");

    svg.append("text")
        .attr("id", "opponentRacer")
        .attr("x", startX)
        .attr("y", 164)
        .attr("text-anchor", "middle")
        .attr("font-size", "28px")
        .attr("transform", `translate(${startX * 2}, 0) scale(-1, 1)`)
        .text("🚗");

  svg.append("text")
    .attr("id", "primaryRaceLabel")
    .attr("x", startX)
    .attr("y", 70)
    .attr("text-anchor", "middle")
    .attr("font-size", "12px")
    .text(primaryCar.car)
    .attr("fill", "#e10600");

  svg.append("text")
    .attr("id", "opponentRaceLabel")
    .attr("x", startX)
    .attr("y", 150)
    .attr("text-anchor", "middle")
    .attr("font-size", "12px")
    .text(opponentCar.car)
    .attr("fill", "#ffcc00");

    svg.append("text")
        .attr("id", "primaryRaceTimer")
        .attr("x", 455)
        .attr("y", 95)
        .attr("font-size", "14px")
        .text("0.00s")
        .attr("fill", "#ff6a00");
    
    svg.append("text")
        .attr("id", "opponentRaceTimer")
        .attr("x", 455)
        .attr("y", 175)
        .attr("font-size", "14px")
        .text("0.00s")
        .attr("fill", "#ffffff");
}

function startRace() {
    drawRaceTrack();

    const svg = d3.select("#raceChart");

    const startX = 60;
    const finishX = 440;
    const raceDuration = Math.max(primaryCar.zero_to_100, opponentCar.zero_to_100) * 1000;
    const startTime = Date.now()

    const timer = d3.timer(() => {
        const elapsed = Date.now() - startTime;

        const primaryProgress = Math.min(elapsed / (primaryCar.zero_to_100 * 1000), 1);
        const opponentProgress = Math.min(elapsed / (opponentCar.zero_to_100 * 1000), 1);

        const primaryX = startX + primaryProgress * (finishX - startX);
        const opponentX = startX + opponentProgress * (finishX - startX);

        svg.select("#primaryRacer")
            .attr("x", primaryX)
            .attr("transform", `translate(${primaryX * 2}, 0) scale(-1, 1)`);

        svg.select("#opponentRacer")
            .attr("x", opponentX)
            .attr("transform", `translate(${opponentX * 2}, 0) scale(-1, 1)`);

        svg.select("#primaryRaceLabel").attr("x", primaryX);
        svg.select("#opponentRaceLabel").attr("x", opponentX);

        if (elapsed >= raceDuration) {
            timer.stop();
        }

    const primaryFinished = primaryProgress >= 1;
    const opponentFinished = opponentProgress >= 1;

    if (!primaryFinished) {
        svg.select("#primaryRaceTimer")
        .text(`${(elapsed / 1000).toFixed(2)}s`);
    } else {
    svg.select("#primaryRaceTimer")
        .text(`${primaryCar.zero_to_100.toFixed(2)}s`);
    }

    if (!opponentFinished) {
        svg.select("#opponentRaceTimer")
        .text(`${(elapsed / 1000).toFixed(2)}s`);
    } else {
        svg.select("#opponentRaceTimer")
        .text(`${opponentCar.zero_to_100.toFixed(2)}s`);
    }
    });
}

d3.select("#racePrimaryCar").on("change", function () {
  const selectedCarName = this.value;

  d3.select("#primaryCar").property("value", selectedCarName);
  primaryCar = cars.find(d => d.car === selectedCarName);

  drawSpeedometer(0);
  d3.select("#timer").text("0.00s");

  d3.select("#raceTitle")
    .text(`${primaryCar.car} vs ${opponentCar.car}`)
    .style("color", "#ffcc00");

  drawRaceTrack();
  drawComparisonChart();
});

function drawComparisonChart() {
  const svg = d3.select("#comparisonChart");
  svg.selectAll("*").remove();

  const width = 900;
  const height = 430;
  const margin = { top: 55, right: 25, bottom: 80, left: 70 };

  const compareCar1 = cars.find(d => d.car === d3.select("#compareCar1").property("value"));
  const compareCar2 = cars.find(d => d.car === d3.select("#compareCar2").property("value"));

  const selectedCars = [primaryCar, compareCar1, compareCar2].filter(Boolean);

  const color = d3.scaleOrdinal()
    .domain(selectedCars.map(d => d.car))
    .range(["#e10600", "#ffcc00", "#ff6a00"]);

  const metrics = [
    { key: "horsepower", label: "HP", format: d => `${Math.round(d)} hp` },
    { key: "torque", label: "Torque", format: d => `${Math.round(d)} Nm` },
    { key: "zero_to_100", label: "0–100", format: d => `${d.toFixed(1)}s` },
    { key: "top_speed", label: "Top Speed", format: d => `${Math.round(d)} km/h` },
    { key: "price", label: "Price", format: d => `$${Math.round(d).toLocaleString()}` }
  ];

  const maxValues = {};
  metrics.forEach(metric => {
    maxValues[metric.key] = d3.max(selectedCars, d => d[metric.key]);
  });

  const minZeroTo100 = d3.min(selectedCars, d => d.zero_to_100);

  const chartData = [];

  selectedCars.forEach(car => {
    metrics.forEach(metric => {
      const rawValue = car[metric.key];

      if (!rawValue || isNaN(rawValue)) return;

      let score;

      if (metric.key === "zero_to_100") {
        score = (minZeroTo100 / rawValue) * 100;
      } else {
        score = (rawValue / maxValues[metric.key]) * 100;
      }

      chartData.push({
        car: car.car,
        metric: metric.label,
        score,
        formattedValue: metric.format(rawValue)
      });
    });
  });

  const x0 = d3.scaleBand()
    .domain(metrics.map(d => d.label))
    .range([margin.left, width - margin.right])
    .paddingInner(0.25);

  const x1 = d3.scaleBand()
    .domain(selectedCars.map(d => d.car))
    .range([0, x0.bandwidth()])
    .padding(0.08);

  const y = d3.scaleLinear()
    .domain([0, 110])
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x0))
    .selectAll("text")
    .style("fill", "#ffffff");

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y))
    .selectAll("text")
    .style("fill", "#aaaaaa"); // muted gray 

  const groups = svg.selectAll("g.metric-group")
    .data(metrics)
    .enter()
    .append("g")
    .attr("class", "metric-group")
    .attr("transform", d => `translate(${x0(d.label)},0)`);

  groups.selectAll("rect")
    .data(metric => chartData.filter(d => d.metric === metric.label))
    .enter()
    .append("rect")
    .attr("x", d => x1(d.car))
    .attr("y", d => y(d.score))
    .attr("width", x1.bandwidth())
    .attr("height", d => y(0) - y(d.score))
    .attr("fill", d => color(d.car));

  groups.selectAll("text.value-label")
    .data(metric => chartData.filter(d => d.metric === metric.label))
    .enter()
    .append("text")
    .attr("class", "value-label")
    .attr("x", d => x1(d.car) + x1.bandwidth() / 2)
    .attr("y", d => y(d.score) - 6)
    .attr("text-anchor", "middle")
    .attr("font-size", "10px")
    .text(d => d.formattedValue)
    .attr("fill", "#ff6a00") // orange
    .attr("font-weight", "bold");

  const legend = svg.append("g")
    .attr("transform", `translate(${margin.left}, 20)`);

  selectedCars.forEach((car, i) => {
    const legendItem = legend.append("g")
      .attr("transform", `translate(${i * 240}, 0)`);

    legendItem.append("rect")
      .attr("width", 14)
      .attr("height", 14)
      .attr("fill", color(car.car));

    legendItem.append("text")
      .attr("x", 20)
      .attr("y", 12)
      .attr("font-size", "12px")
      .text(car.car)
      .attr("fill", "#ffffff") // white;
  });

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", height - 25)
    .attr("text-anchor", "middle")
    .attr("fill", "#ffffff")
    .text("Each metric is scaled 0–100 among the selected cars");

  svg.append("text")
    .attr("x", -height / 2)
    .attr("y", 22)
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .attr("fill", "#ffcc00")
    .text("Normalized Score");
}