import React, { useEffect, useState } from "react";
import '../styles/Stats.css'; // Updated import path
import axios from "axios";
import {
  BarChart,
  Bar, 
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  Cell,
  ResponsiveContainer,
  PieChart,
  Pie,
  Sector
} from "recharts";
import {
  ComposableMap,
  Geographies,
  Geography,
} from "react-simple-maps";
import { Tooltip as ReactTooltip } from "react-tooltip";
import * as d3 from "d3";



const COLORS = ["#0088FE", "#FF8042", "#00C49F"];

const indiaGeoUrl =
  "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson";
const gujaratDistrictsGeoUrl =
  "https://gist.githubusercontent.com/kboul/6e5138826d2592cdde021fd842451163/raw/ab916b56ea3fc18df1e347dee8d10b8160b97d0c/gujarat.json";

const CovidStats = () => {
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [casesMapData, setCasesMapData] = useState([]);
  const [vaccineMapData, setVaccineMapData] = useState([]);
  const [dailyFirstDose, setDailyFirstDose] = useState([]);
  const [dailySecondDose, setDailySecondDose] = useState([]);
  const [vaccineTrend, setVaccineTrend] = useState([]);
  const [vaccineTypeBarData, setVaccineTypeBarData] = useState([]);
  const [genderBarData, setGenderBarData] = useState([]);
  const [tooltipContent, setTooltipContent] = useState("");
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [geoUrl, setGeoUrl] = useState(indiaGeoUrl);
  const [viewMode, setViewMode] = useState("cases");
  const [vaccinationData, setVaccinationData] = useState([]);
  const [activePieIndex, setActivePieIndex] = useState(0);
  const [gujaratVaccineTrend, setGujaratVaccineTrend] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => { 
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        // Fetch overall India stats (cases)
        const statsResponse = await axios.get("http://localhost:8000/api/covid-stats");
        setStats(statsResponse.data.india);

        // Fetch trend data for cases over time
        const trendResponse = await axios.get("http://localhost:8000/api/covid-trend");
        const formatted = trendResponse.data.map((item) => ({
          date: new Date(item.date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          }),
          cases: item.new_cases,
        })); 
        setTrend(formatted);
      } catch (err) {
        console.error("Error fetching initial data:", err);
      } finally {
        setIsLoading(false); 
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!selectedRegion) {
      // Cases data for India states
      axios
        .get("https://disease.sh/v3/covid-19/gov/India")
        .then((res) => setCasesMapData(res.data.states))
        .catch((err) => console.error("Error fetching cases states data:", err));

      // Vaccine data from the provided URL - Use CORS proxy to bypass CORS
      axios
        .get(
          "https://cors-anywhere.herokuapp.com/https://covidtoday.github.io/backend/state_data/state_vaccine.json"
        )
        .then((res) => {
          const data = res.data || {};
          const indiaData = data.India || {};
          const dates = indiaData.dates || [];

          // Set daily doses for India
          setDailyFirstDose(indiaData.daily_firstdose || []);
          setDailySecondDose(indiaData.daily_seconddose || []);

          // Compute cumulative trend for India
          const trend = [];
          let cumFirst = 0;
          let cumSecond = 0;
          for (let i = 0; i < dates.length; i++) {
            cumFirst += indiaData.daily_firstdose[i] || 0;
            cumSecond += indiaData.daily_seconddose[i] || 0;
            trend.push({
              date: dates[i],
              cumFirst,
              cumSecond,
              cumTotal: cumFirst + cumSecond,
            });
          }
          setVaccineTrend(trend);

          // Set bar data for vaccine types (latest for India)
          const lastIdx = dates.length - 1;
          if (lastIdx >= 0) {
            setVaccineTypeBarData([
              { name: "Covaxin", value: indiaData.cum_covaxin[lastIdx] || 0 },
              { name: "Covishield", value: indiaData.cum_covishield[lastIdx] || 0 },
            ]);

            setGenderBarData([
              { name: "Male", value: indiaData.cum_male[lastIdx] || 0 },
              { name: "Female", value: indiaData.cum_female[lastIdx] || 0 },
              // { name: "Transgender", value: indiaData.cum_trans[lastIdx] || 0 },
            ]);
          }

          // Process state-wise data for map and table
          const statesData = [];
          for (const [state, sData] of Object.entries(data)) {
            if (state === "India") continue;
            const sDates = sData.dates || [];
            const sLastIdx = sDates.length - 1;
            if (sLastIdx < 0) continue;

            const dose1 = sData.daily_firstdose.reduce(
              (sum, v) => sum + (v || 0),
              0
            );
            const dose2 = sData.daily_seconddose.reduce(
              (sum, v) => sum + (v || 0),
              0
            );
            const total_vaccinated = sData.cum_doses[sLastIdx] || dose1 + dose2;
            const pct_onedose = sData.pct_population_onedose[sLastIdx] || 0;
            const population =
              pct_onedose > 0 ? Math.round(dose1 / (pct_onedose / 100)) : 0;

            statesData.push({
              state,
              total_vaccinated,
              dose1,
              dose2,
              population,
            });
          }
          setVaccineMapData(statesData);
          setVaccinationData(statesData);
        })
        .catch((err) => {
          console.error("Error fetching vaccine data:", err);
          setVaccineMapData([]);
          setDailyFirstDose([]);
          setDailySecondDose([]);
          setVaccineTrend([]);
          setVaccineTypeBarData([]);
          setGenderBarData([]);
        });

      setGeoUrl(indiaGeoUrl);
    } else if (selectedRegion === "Gujarat") {
      // Fake district data for cases
      const fakeDistrictData = [
        { district: "Ahmadabad", cases: 25000, deaths: 300, recovered: 24000, active: 700 },
        { district: "Surat", cases: 18000, deaths: 250, recovered: 17000, active: 750 },
        { district: "Vadodara", cases: 12000, deaths: 150, recovered: 11000, active: 850 },
        { district: "Rajkot", cases: 9000, deaths: 100, recovered: 8600, active: 300 },
        { district: "Bhavnagar", cases: 6000, deaths: 60, recovered: 5800, active: 140 },
        { district: "Jamnagar", cases: 5000, deaths: 55, recovered: 4800, active: 145 },
        { district: "Gandhinagar", cases: 4000, deaths: 40, recovered: 3850, active: 110 },
        { district: "Junagadh", cases: 3500, deaths: 30, recovered: 3400, active: 70 },
        { district: "Anand", cases: 3000, deaths: 25, recovered: 2900, active: 75 },
        { district: "Nadiad", cases: 2800, deaths: 20, recovered: 2700, active: 80 },
        { district: "Surendranagar", cases: 2600, deaths: 18, recovered: 2500, active: 82 },
        { district: "Bharuch", cases: 2400, deaths: 15, recovered: 2300, active: 85 },
        { district: "Kheda", cases: 2200, deaths: 12, recovered: 2100, active: 88 },
        { district: "Mehsana", cases: 2000, deaths: 10, recovered: 1900, active: 90 },
        { district: "Porbandar", cases: 1800, deaths: 8, recovered: 1720, active: 72 },
        { district: "Patan", cases: 1600, deaths: 5, recovered: 1550, active: 45 },
        { district: "Vapi", cases: 1400, deaths: 5, recovered: 1350, active: 45 },
        { district: "Valsad", cases: 1200, deaths: 4, recovered: 1150, active: 46 },
        { district: "Dahod", cases: 1000, deaths: 3, recovered: 950, active: 47 },
        { district: "Surendranagar", cases: 800, deaths: 2, recovered: 760, active: 38 },
      ];


      // Fake vaccination trend data for Gujarat
      const fakeGujaratTrend = [];
      let cumFirst = 0;
      let cumSecond = 0;
      const startDate = new Date(2021, 0, 1); // January 1, 2021
      for (let i = 0; i < 12; i++) { // 12 months of data
        const date = new Date(startDate);
        date.setMonth(startDate.getMonth() + i);
        const monthFirstDose = Math.floor(Math.random() * 500000) + 200000;
        const monthSecondDose = Math.floor(Math.random() * 300000) + 100000;
        cumFirst += monthFirstDose;
        cumSecond += monthSecondDose;

        fakeGujaratTrend.push({
          date: date.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
          cumFirst, 
          cumSecond,
          cumTotal: cumFirst + cumSecond,
        });
      }
      setGujaratVaccineTrend(fakeGujaratTrend);

      // Fake vaccination data for Gujarat districts
      const fakeVaccineData = [
        { district: "Ahmadabad", total_vaccinated: 4500000, dose1: 3000000, dose2: 1500000, population: 8000000 },
        { district: "Surat", total_vaccinated: 3800000, dose1: 2500000, dose2: 1300000, population: 7000000 },
        { district: "Vadodara", total_vaccinated: 2200000, dose1: 1500000, dose2: 700000, population: 4000000 },
        { district: "Rajkot", total_vaccinated: 1800000, dose1: 1200000, dose2: 600000, population: 3500000 },
        { district: "Bhavnagar", total_vaccinated: 1200000, dose1: 800000, dose2: 400000, population: 3000000 },
        { district: "Jamnagar", total_vaccinated: 1000000, dose1: 650000, dose2: 350000, population: 2500000 },
        { district: "Gandhinagar", total_vaccinated: 900000, dose1: 600000, dose2: 300000, population: 2000000 },
        { district: "Junagadh", total_vaccinated: 800000, dose1: 500000, dose2: 300000, population: 1800000 },
        { district: "Anand", total_vaccinated: 700000, dose1: 450000, dose2: 250000, population: 1600000 },
        { district: "Nadiad", total_vaccinated: 650000, dose1: 400000, dose2: 250000, population: 1500000 },
        { district: "Surendranagar", total_vaccinated: 600000, dose1: 370000, dose2: 230000, population: 1400000 },
        { district: "Bharuch", total_vaccinated: 550000, dose1: 350000, dose2: 200000, population: 1300000 },
        { district: "Kheda", total_vaccinated: 500000, dose1: 320000, dose2: 180000, population: 1200000 },
        { district: "Mehsana", total_vaccinated: 450000, dose1: 280000, dose2: 170000, population: 1100000 },
        { district: "Porbandar", total_vaccinated: 400000, dose1: 250000, dose2: 150000, population: 1000000 },
        { district: "Patan", total_vaccinated: 350000, dose1: 220000, dose2: 130000, population: 900000 },
        { district: "Vapi", total_vaccinated: 300000, dose1: 180000, dose2: 120000, population: 800000 },
        { district: "Valsad", total_vaccinated: 280000, dose1: 170000, dose2: 110000, population: 750000 },
        { district: "Dahod", total_vaccinated: 250000, dose1: 150000, dose2: 100000, population: 700000 },
      ];


      // Fake gender data for Gujarat
      const fakeGujaratGenderData = [
        { name: "Male", value: 5500000 },
        { name: "Female", value: 4500000 },
        // { name: "Transgender", value: 50000 },
      ];

      setCasesMapData(fakeDistrictData);
      setVaccinationData(fakeVaccineData);
      setGenderBarData(fakeGujaratGenderData);
      setGeoUrl(gujaratDistrictsGeoUrl);
    }
  }, [selectedRegion]);

  const renderActiveShape = (props) => {
    const RADIAN = Math.PI / 180;
    const {
      cx,
      cy,
      midAngle,
      innerRadius,
      outerRadius,
      startAngle,
      endAngle,
      fill,
      payload,
      percent,
      value
    } = props;
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 10) * cos;
    const sy = cy + (outerRadius + 10) * sin;
    const mx = cx + (outerRadius + 30) * cos;
    const my = cy + (outerRadius + 30) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 22;
    const ey = my;
    const textAnchor = cos >= 0 ? "start" : "end";

    return (
      <g>
        <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
          {payload.name}
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 6}
          outerRadius={outerRadius + 10}
          fill={fill}
        />
        <path
          d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
          stroke={fill}
          fill="none"
        />
        <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
        <text
          x={ex + (cos >= 0 ? 1 : -1) * 12}
          y={ey}
          textAnchor={textAnchor}
          fill="#333"
        >{`${value.toLocaleString()}`}</text>
        <text
          x={ex + (cos >= 0 ? 1 : -1) * 12}
          y={ey}
          dy={18}
          textAnchor={textAnchor}
          fill="#999"
        >
          {`(${(percent * 100).toFixed(2)}%)`}
        </text>
      </g>
    );
  };

  if (isLoading || !stats) {
    return (
      <div className="covid-stats-container">
        <div className="covid-stats-loader">
          <div className="covid-stats-spinner"></div>
          <p className="covid-stats-loader-text">Loading COVID-19 data...</p>
        </div>
      </div>
    );
  }

  // Helper: Get region stats for cases
  const getRegionCasesStats = (name) => {
    if (!name) return null;
    return (
      casesMapData.find(
        (r) =>
          (r.state || r.district)?.toLowerCase().trim() ===  name.toLowerCase().trim()
      ) || null
    );
  };

  // Helper: Get vaccine stats for state or district name
  const getVaccineStats = (name) => {
    if (!name) return null;
    return vaccinationData.find(
      (s) => (s.state || s.district)?.toLowerCase().trim() === name.toLowerCase().trim()
    );
  };

  // For cases map coloring
  const caseValues = casesMapData.map((r) => r.cases || 0);
  const maxCases = Math.max(...caseValues);
  const minCases = Math.min(...caseValues);
  const caseColorScale = d3
    .scaleLinear()
    .domain([minCases, maxCases]) 
    .range(["#ffe5e5", "#800000"]);

  // For vaccine map coloring (percent dose 1)
  const vaccPercents = vaccinationData.map(
    (s) => (s.dose1 / s.population) * 100 || 0
  );
  const maxVaccPercent = Math.max(...vaccPercents, 0);
  const minVaccPercent = Math.min(...vaccPercents, 0);
  const vaccColorScale = d3
    .scaleLinear()
    .domain([minVaccPercent, maxVaccPercent])
    .range(["#e0f3f8", 'green']);

  // Bar chart data for cases or Gujarat districts
  const barData =
    selectedRegion === "Gujarat"
      ? [
        {
          name: "Active",
          value: casesMapData.reduce((sum, d) => sum + (d.active || 0), 0),
        },
        {
          name: "Deaths",
          value: casesMapData.reduce((sum, d) => sum + (d.deaths || 0), 0),
        },
        {
          name: "Recovered",
          value: casesMapData.reduce((sum, d) => sum + (d.recovered || 0), 0),
        },
      ]
      : [
        { name: "Active", value: stats.active },
        { name: "Deaths", value: stats.deaths },
        { name: "Recovered", value: stats.recovered },
      ];

  // Trend line data
  const lineData = selectedRegion === "Gujarat" ? [] : trend;

  // Vaccination bar data for Gujarat districts
  const vaccBarData = selectedRegion === "Gujarat" ? [
    {
      name: "Dose 1",
      value: vaccinationData.reduce((sum, d) => sum + (d.dose1 || 0), 0),
    },
    {
      name: "Dose 2",
      value: vaccinationData.reduce((sum, d) => sum + (d.dose2 || 0), 0),
    },
  ] : [];

  return (
    <div className="covid-stats-container covid-stats-fade-in">
      <div className="covid-stats-header">
        <h1 className="covid-stats-title">
           COVID-19 Dashboard - {selectedRegion || "India"}
        </h1>
      </div>

      {selectedRegion && (
        <button
          onClick={() => setSelectedRegion(null)}
          className="covid-stats-btn covid-stats-btn-back"
        >
          ⬅ Back to India
        </button>
      )}

      {/* Toggle buttons */}
      <div className="covid-stats-view-toggle">
        <button
          onClick={() => setViewMode("cases")}
          className={`covid-stats-btn ${viewMode === "cases" ? "covid-stats-btn-primary" : "covid-stats-btn-secondary"}`}
        >
          Cases
        </button>
        <button
          onClick={() => setViewMode("vaccination")}
          className={`covid-stats-btn ${viewMode === "vaccination" ? "covid-stats-btn-primary" : "covid-stats-btn-secondary"}`}
        >
          Vaccination
        </button>
      </div>

      {viewMode === "cases" ? (
        <>
          <h2 className="covid-stats-section-title">
            🗺 {selectedRegion ? "District-wise Overview of Gujarat" : "State-wise Overview of India"}
          </h2>

          <div className="covid-stats-content-row">
            {/* Cases Map */}
            <div className="covid-stats-map-container">
              <div className="covid-stats-map-wrapper">
                <ComposableMap
                  projection="geoMercator"
                  projectionConfig={{
                    scale: selectedRegion ? 3500 : 1000,
                    center: selectedRegion ? [72.5, 22.5] : [82, 22],
                  }}
                  width={800}
                  height={800}
                  style={{ width: "100%", height: "auto", cursor: "pointer" }}
                >
                  <Geographies geography={geoUrl}>
                    {({ geographies }) =>
                      geographies.map((geo) => {
                        const name = selectedRegion
                          ? geo.properties.NAME_2 || geo.properties.DISTRICT || geo.properties.district
                          : geo.properties.NAME_1;
                        const regionData = getRegionCasesStats(name);
                        const fillColor = regionData
                          ? caseColorScale(regionData.cases)
                          : "#ccc";
                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            fill={fillColor}
                            stroke="#333"
                            onClick={() => {
                              if (!selectedRegion && name === "Gujarat") {
                                setSelectedRegion("Gujarat");
                              }
                            }}
                            onMouseEnter={() => {
                              if (regionData) {
                                setTooltipContent(
                                  `${name}\nCases: ${regionData.cases.toLocaleString()} | Deaths: ${regionData.deaths.toLocaleString()} | Recovered: ${regionData.recovered.toLocaleString()}`
                                );
                              } else {
                                setTooltipContent(`${name}\nNo data`);
                              }
                            }}
                            onMouseLeave={() => setTooltipContent("")}
                            data-tooltip-id="map-tooltip"
                            style={{
                              default: { outline: "none" },
                              hover: { fill: "#ffcc00", outline: "none" },
                              pressed: { outline: "none" },
                            }}
                          />
                        );
                      })
                    }
                  </Geographies>
                </ComposableMap>
                <ReactTooltip id="map-tooltip" place="top" effect="solid">
                  <div className="covid-stats-tooltip">
                    {tooltipContent.split('\n').map((line, i) => (
                      <div key={i} className="covid-stats-tooltip-line">{line}</div>
                    ))}
                  </div>
                </ReactTooltip>
              </div>
            </div>

            {/* Cases Table */}
            <div className="covid-stats-table-container">
              <h3 className="covid-stats-table-header">
                {selectedRegion ? "District" : "State"} Stats
              </h3>
              <div className="covid-stats-table-scroll">
                <table className="covid-stats-table">
                  <thead>
                    <tr>
                      <th>{selectedRegion ? "District" : "State"}</th>
                      <th>Cases</th>
                      <th>Deaths</th>
                      <th>Recovered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {casesMapData.map((r, idx) => (
                      <tr
                        key={idx}
                        className={tooltipContent.startsWith(r.state || r.district) ? "highlighted" : ""}
                      >
                        <td>{r.state || r.district}</td>
                        <td>{(r.cases || 0).toLocaleString()}</td>
                        <td>{(r.deaths || 0).toLocaleString()}</td>
                        <td>{(r.recovered || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Bar Chart for cases */}
          <div className="covid-stats-graph-section">
            <h2 className="covid-stats-graph-header">Bar Graph - Active, Deaths, Recovered</h2>
            <div className="covid-stats-graph-container">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend /> 
                  <Bar dataKey="value">
                    {barData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Line Chart for trend */}
          <div className="covid-stats-graph-section">
            <h2 className="covid-stats-graph-header">Line Graph - Trend Over Time</h2>
            <div className="covid-stats-graph-container">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="cases"
                    stroke="#8884d8"
                    name="New Cases"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Vaccination View */}
          <h2 className="covid-stats-section-title">
            🗺 {selectedRegion ? "District-wise" : "State-wise"} Vaccination Coverage
          </h2>

          <div className="covid-stats-content-row">
            <div className="covid-stats-map-container">
              <div className="covid-stats-map-wrapper">
                <ComposableMap
                  projection="geoMercator"
                  projectionConfig={{
                    scale: selectedRegion ? 3500 : 1000,
                    center: selectedRegion ? [72.5, 22.5] : [82, 22],
                  }}
                  width={800}
                  height={800}
                  style={{ width: "100%", height: "auto", cursor: selectedRegion ? "default" : "pointer" }}
                >
                  <Geographies geography={geoUrl}>
                    {({ geographies }) =>
                      geographies.map((geo) => {
                        const name = selectedRegion
                          ? geo.properties.NAME_2 || geo.properties.DISTRICT || geo.properties.district
                          : geo.properties.NAME_1;
                        const vStats = getVaccineStats(name);
                        const dose1Percent =
                          vStats && vStats.dose1 && vStats.population
                            ? (vStats.dose1 / vStats.population) * 100
                            : 0;
                        const fillColor = vaccColorScale(dose1Percent);
                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            fill={fillColor}
                            stroke="#999"
                            onClick={() => {
                              if (!selectedRegion && name === "Gujarat") {
                                setSelectedRegion("Gujarat");
                              }
                            }}
                            onMouseEnter={() => {
                              if (vStats) {
                                setTooltipContent(
                                  `${name}\nTotal Vaccinated: ${vStats.total_vaccinated?.toLocaleString() || "N/A"
                                  }\nDose 1: ${vStats.dose1?.toLocaleString() || "N/A"} (${dose1Percent.toFixed(
                                    2
                                  )}%)\nDose 2: ${vStats.dose2?.toLocaleString() || "N/A"}`
                                );
                              } else {
                                setTooltipContent(`${name}\nNo vaccination data`);
                              }
                            }}
                            onMouseLeave={() => setTooltipContent("")}
                            data-tooltip-id="map-tooltip"
                            style={{
                              default: { outline: "none" },
                              hover: { fill: "#ffcc00", outline: "none" },
                              pressed: { outline: "none" },
                            }}
                          />
                        );
                      })
                    }
                  </Geographies>
                </ComposableMap>
                <ReactTooltip id="map-tooltip" place="top" effect="solid">
                  <div className="covid-stats-tooltip">
                    {tooltipContent.split('\n').map((line, i) => (
                      <div key={i} className="covid-stats-tooltip-line">{line}</div>
                    ))}
                  </div>
                </ReactTooltip>
              </div>
            </div>

            {/* Vaccine Table */}
            <div className="covid-stats-table-container">
              <h3 className="covid-stats-table-header">
                {selectedRegion ? "District" : "State"} Vaccination Data
              </h3>
              <div className="covid-stats-table-scroll">
                <table className="covid-stats-table">
                  <thead>
                    <tr>
                      <th>{selectedRegion ? "District" : "State"}</th>
                      <th>Total Vaccinated</th>
                      <th>Dose 1</th>
                      <th>Dose 2</th>
                      {!selectedRegion && <th>Population</th>}
                      <th>% Dose 1 Vaccinated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(vaccinationData) && vaccinationData.length > 0 ? (
                      vaccinationData.map((s, i) => {
                        const dose1Percent =
                          s.dose1 && s.population
                            ? ((s.dose1 / s.population) * 100).toFixed(2)
                            : "-";
                        return (
                          <tr
                            key={i}
                            className={tooltipContent.startsWith(s.state || s.district) ? "highlighted" : ""}
                          >
                            <td>{s.state || s.district || "-"}</td>
                            <td>{s.total_vaccinated?.toLocaleString() || "-"}</td>
                            <td>{s.dose1?.toLocaleString() || "-"}</td>
                            <td>{s.dose2?.toLocaleString() || "-"}</td>
                            {!selectedRegion && <td>{s.population?.toLocaleString() || "-"}</td>}
                            <td>{dose1Percent}</td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={selectedRegion ? 5 : 6}>
                          <div className="covid-stats-no-data">
                            No vaccination data available
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {selectedRegion === "Gujarat" ? (
            <>
              {/* Line Chart for Gujarat Vaccination Trend */}
              <div className="covid-stats-graph-section">
                <h2 className="covid-stats-graph-header">Line Graph - Vaccination Trend Over Time (Gujarat)</h2>
                <div className="covid-stats-graph-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={gujaratVaccineTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="cumFirst"
                        stroke="#8884d8"
                        name="Cumulative First Dose"
                      />
                      <Line
                        type="monotone"
                        dataKey="cumSecond"
                        stroke="#82ca9d"
                        name="Cumulative Second Dose"
                      />
                      <Line
                        type="monotone"
                        dataKey="cumTotal"
                        stroke="#ff7300"
                        name="Cumulative Total Doses"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Vaccination Bar Chart for Gujarat districts */}
              <div className="covid-stats-graph-section">
                <h2 className="covid-stats-graph-header">Bar Graph - Vaccination Overview (Gujarat)</h2>
                <div className="covid-stats-graph-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vaccBarData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Bar dataKey="value">
                        {vaccBarData.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart for Gender Breakdown in Gujarat */}
              <div className="covid-stats-graph-section">
                <h2 className="covid-stats-graph-header">Pie Chart - Gender Breakdown (Gujarat)</h2>
                <div className="covid-stats-graph-container">
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        activeIndex={activePieIndex}
                        activeShape={renderActiveShape}
                        data={genderBarData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        onMouseEnter={(_, index) => setActivePieIndex(index)}
                      >
                        {genderBarData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Vaccination Trend Line Chart */}
              <div className="covid-stats-graph-section">
                <h2 className="covid-stats-graph-header">Line Graph - Vaccination Trend Over Time (India)</h2>
                <div className="covid-stats-graph-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={vaccineTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="cumFirst"
                        stroke="#8884d8"
                        name="Cumulative First Dose"
                      />
                      <Line
                        type="monotone"
                        dataKey="cumSecond"
                        stroke="#82ca9d"
                        name="Cumulative Second Dose"
                      />
                      <Line
                        type="monotone"
                        dataKey="cumTotal"
                        stroke="#ff7300"
                        name="Cumulative Total Doses"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Vaccine Types Bar Chart */}
              <div className="covid-stats-graph-section">
                <h2 className="covid-stats-graph-header">Bar Graph - Vaccine Type Breakdown (India)</h2>
                <div className="covid-stats-graph-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vaccineTypeBarData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Bar dataKey="value">
                        {vaccineTypeBarData.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gender Breakdown Pie Chart */}
              <div className="covid-stats-graph-section">
                <h2 className="covid-stats-graph-header">Pie Chart - Gender Breakdown (India)</h2>
                <div className="covid-stats-graph-container">
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        activeIndex={activePieIndex}
                        activeShape={renderActiveShape}
                        data={genderBarData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        onMouseEnter={(_, index) => setActivePieIndex(index)}
                      >
                        {genderBarData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default CovidStats;