// import React, { useState } from 'react';
// import axios from 'axios';
// import { Bar } from 'react-chartjs-2';
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Tooltip,
//   Legend,
// } from 'chart.js';
// import '../styles/Compare.css';

// ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// const CompareCountries = () => {
//   const [country1, setCountry1] = useState('');
//   const [country2, setCountry2] = useState('');
//   const [covidData, setCovidData] = useState(null);
//   const [vaccineData, setVaccineData] = useState(null);
//   const [error, setError] = useState('');

//   // Helper to generate comparison text between two values for a metric
//   const getComparisonText = (valA, valB, metricName, countryA, countryB) => {
//     if (valA === valB) {
//       return `Both ${countryA} and ${countryB} have the same number of ${metricName.toLowerCase()}.`;
//     }
//     const diff = Math.abs(valA - valB);
//     const percent = ((diff / Math.max(valA, valB)) * 100).toFixed(2);
//     if (valA > valB) {
//       return `${countryA} has ${diff.toLocaleString()} more ${metricName.toLowerCase()} than ${countryB} (${percent}% higher).;`
//     } else {
//       return `${countryB} has ${diff.toLocaleString()} more ${metricName.toLowerCase()} than ${countryA} (${percent}% higher).;`
//     }
//   };

//   const handleCompare = async () => {
//     if (!country1 || !country2) {
//       setError('Please enter both country names');
//       return;
//     }
//     try {
//       const [covidRes, vaccineRes] = await Promise.all([
//         axios.get('http://localhost:8000/api/compare', {
//           params: { country1, country2 },
//         }),
//         axios.get('http://localhost:8000/api/compare-vaccine', {
//           params: { country1, country2 },
//         }),
//       ]);
//       setCovidData(covidRes.data);
//       setVaccineData(vaccineRes.data);
//       setError('');
//     } catch (err) {
//       console.error(err);
//       setError('Failed to fetch data. Please check the country names.');
//       setCovidData(null);
//       setVaccineData(null);
//     }
//   };

//   const renderCovidChart = () => {
//     if (!covidData) return null;
//     const labels = ['Cases', 'Deaths', 'Recovered', 'Population'];
//     const countryA = Object.keys(covidData)[0];
//     const countryB = Object.keys(covidData)[1];
//     const chartData = {
//       labels,
//       datasets: [
//         {
//           label: countryA,
//           data: [
//             covidData[countryA].cases,
//             covidData[countryA].deaths,
//             covidData[countryA].recovered,
//             covidData[countryA].population,
//           ],
//           backgroundColor: 'rgba(54, 162, 235, 0.7)',
//         },
//         {
//           label: countryB,
//           data: [
//             covidData[countryB].cases,
//             covidData[countryB].deaths,
//             covidData[countryB].recovered,
//             covidData[countryB].population,
//           ],
//           backgroundColor: 'rgba(255, 99, 132, 0.7)',
//         },
//       ],
//     };
//     return <Bar data={chartData} />;
//   };

//   const renderVaccineBarChart = () => {
//     if (!vaccineData) return null;
//     const labels = ['Vaccinated', 'Unvaccinated', 'Total Doses'];
//     const countryA = Object.keys(vaccineData)[0];
//     const countryB = Object.keys(vaccineData)[1];
//     const chartData = {
//       labels,
//       datasets: [
//         {
//           label: countryA,
//           data: [
//             vaccineData[countryA].vaccinated,
//             vaccineData[countryA].unvaccinated,
//             vaccineData[countryA].total_doses,
//           ],
//           backgroundColor: 'rgba(54, 162, 235, 0.7)',
//         },
//         {
//           label: countryB,
//           data: [
//             vaccineData[countryB].vaccinated,
//             vaccineData[countryB].unvaccinated,
//             vaccineData[countryB].total_doses,
//           ],
//           backgroundColor: 'rgba(255, 159, 64, 0.7)',
//         },
//       ],
//     };
//     return <Bar data={chartData} />;
//   };

//   return (
//     <div className="max-w-5xl mx-auto p-6">
//       <h2 className="text-2xl font-semibold mb-4 text-center">
//         Compare COVID-19 Stats and Vaccinations
//       </h2>
//       <div className="flex flex-col md:flex-row justify-center gap-4 mb-6">
//         <input
//           type="text"
//           value={country1}
//           onChange={(e) => setCountry1(e.target.value)}
//           placeholder="Enter first country"
//           className="border px-4 py-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="text"
//           value={country2}
//           onChange={(e) => setCountry2(e.target.value)}
//           placeholder="Enter second country"
//           className="border px-4 py-2 rounded w-full md:w-1/3"
//         />
//         <button
//           onClick={handleCompare}
//           className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
//         >
//           Compare
//         </button>
//       </div>
//       {error && <p className="text-red-600 text-center mb-4">{error}</p>}
//       {covidData && (
//         <div className="chart-info-wrapper">
//           <div className="chart-container">
//             <h3 className="chart-title">Case Statistics Comparison</h3>
//             {renderCovidChart()}
//           </div>
//           <div className="info-container">
//             <div className="countries-comparison">
//               {Object.entries(covidData).map(([country, stats]) => (
//                 <div key={country} className="country-stats">
//                   <h3>{country}</h3>
//                   <ul>
//                     <li>
//                       <strong>Cases:</strong> {stats.cases.toLocaleString()}
//                     </li>
//                     <li>
//                       <strong>Deaths:</strong> {stats.deaths.toLocaleString()}
//                     </li>
//                     <li>
//                       <strong>Recovered:</strong> {stats.recovered.toLocaleString()}
//                     </li>
//                     <li>
//                       <strong>Population:</strong> {stats.population.toLocaleString()}
//                     </li>
//                   </ul>
//                 </div>
//               ))}
//             </div>
//             {/* Add dynamic comparison text for Covid stats */}
//             <div className="insights-section">
//               <h4 className="text-lg font-semibold mb-2">Insights:</h4>
//               <ul>
//                 {['cases', 'deaths', 'recovered', 'population'].map((metric) => {
//                   const countryA = Object.keys(covidData)[0];
//                   const countryB = Object.keys(covidData)[1];
//                   return (
//                     <li key={metric}>
//                       {getComparisonText(
//                         covidData[countryA][metric],
//                         covidData[countryB][metric],
//                         metric.charAt(0).toUpperCase() + metric.slice(1),
//                         countryA,
//                         countryB
//                       )}
//                     </li>
//                   );
//                 })}
//               </ul>
//             </div>
//           </div>
//         </div>
//       )}
//       {vaccineData && (
//         <div className="chart-info-wrapper">
//           <div className="chart-container">
//             <h3 className="chart-title">Vaccination Comparison</h3>
//             {renderVaccineBarChart()}
//           </div>
//           <div className="info-container">
//             <div className="countries-comparison">
//               {Object.entries(vaccineData).map(([country, stats]) => (
//                 <div key={country} className="country-stats">
//                   <h3>{country}</h3>
//                   <ul>
//                     <li>
//                       <strong>Vaccinated:</strong> {stats.vaccinated.toLocaleString()}
//                     </li>
//                     <li>
//                       <strong>Unvaccinated:</strong> {stats.unvaccinated.toLocaleString()}
//                     </li>
//                     <li>
//                       <strong>Total Doses:</strong> {stats.total_doses.toLocaleString()}
//                     </li>
//                   </ul>
//                 </div>
//               ))}
//             </div>
//             {/* Add dynamic comparison text for vaccine stats */}
//             <div className="insights-section">
//               <h4 className="text-lg font-semibold mb-2">Insights:</h4>
//               <ul>
//                 {['vaccinated', 'unvaccinated', 'total_doses'].map((metric) => {
//                   const countryA = Object.keys(vaccineData)[0];
//                   const countryB = Object.keys(vaccineData)[1];
//                   const label = metric
//                     .split('_')
//                     .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
//                     .join(' ');
//                   return (
//                     <li key={metric}>
//                       {getComparisonText(
//                         vaccineData[countryA][metric],
//                         vaccineData[countryB][metric],
//                         label,
//                         countryA,
//                         countryB
//                       )}
//                     </li>
//                   );
//                 })}
//               </ul>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CompareCountries;



import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import '../styles/Compare.css'; 

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const CompareCountries = () => {
  const [country1, setCountry1] = useState('');
  const [country2, setCountry2] = useState('');
  const [covidData, setCovidData] = useState(null);
  const [vaccineData, setVaccineData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const getComparisonText = (valA, valB, metricName, countryA, countryB) => {
    if (valA === valB) {
      return `Both ${countryA} and ${countryB} have the same number of ${metricName.toLowerCase()}.`;
    }
    const diff = Math.abs(valA - valB);
    const percent = ((diff / Math.max(valA, valB)) * 100).toFixed(2);
    if (valA > valB) {
      return `${countryA} has ${diff.toLocaleString()} more ${metricName.toLowerCase()} than ${countryB} (${percent}% higher).`;
    } else {
      return `${countryB} has ${diff.toLocaleString()} more ${metricName.toLowerCase()} than ${countryA} (${percent}% higher).`;
    }
  };

  const handleCompare = async () => {
    if (!country1 || !country2) {
      setError('Please enter both country names');
      return;
    }

    setLoading(true);
    setShowResults(false);
    setError('');

    try {
      const [covidRes, vaccineRes] = await Promise.all([
        axios.get('http://localhost:8000/api/compare', {
          params: { country1, country2 },
        }),
        axios.get('http://localhost:8000/api/compare-vaccine', {
          params: { country1, country2 },
        }),
      ]);

      setCovidData(covidRes.data);
      setVaccineData(vaccineRes.data);

      // Small delay to ensure loading spinner shows
      setTimeout(() => {
        setLoading(false);
        setShowResults(true);
      }, 500);

    } catch (err) {
      console.error(err);
      setError('Failed to fetch data. Please check the country names.');
      setCovidData(null);
      setVaccineData(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showResults) {
      // Scroll to results with smooth animation
      const resultsElement = document.querySelector('.compare-results-container');
      if (resultsElement) {
        resultsElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [showResults]);

  const renderCovidChart = () => {
    if (!covidData) return null;
    const labels = ['Cases', 'Deaths', 'Recovered', 'Population'];
    const countryA = Object.keys(covidData)[0];
    const countryB = Object.keys(covidData)[1];
    const chartData = {
      labels,
      datasets: [
        {
          label: countryA,
          data: [
            covidData[countryA].cases,
            covidData[countryA].deaths,
            covidData[countryA].recovered,
            covidData[countryA].population,
          ],
          backgroundColor: 'rgba(54, 162, 235, 0.7)',
        },
        {
          label: countryB,
          data: [
            covidData[countryB].cases,
            covidData[countryB].deaths,
            covidData[countryB].recovered,
            covidData[countryB].population,
          ],
          backgroundColor: 'rgba(255, 99, 132, 0.7)',
        },
      ],
    };
    return <Bar data={chartData} />;
  };

  const renderVaccineBarChart = () => {
    if (!vaccineData) return null;
    const labels = ['Vaccinated', 'Unvaccinated', 'Total Doses'];
    const countryA = Object.keys(vaccineData)[0];
    const countryB = Object.keys(vaccineData)[1];
    const chartData = {
      labels,
      datasets: [
        {
          label: countryA,
          data: [
            vaccineData[countryA].vaccinated,
            vaccineData[countryA].unvaccinated,
            vaccineData[countryA].total_doses,
          ],
          backgroundColor: 'rgba(54, 162, 235, 0.7)',
        },
        {
          label: countryB,
          data: [
            vaccineData[countryB].vaccinated,
            vaccineData[countryB].unvaccinated,
            vaccineData[countryB].total_doses,
          ],
          backgroundColor: 'rgba(255, 159, 64, 0.7)',
        },
      ],
    };
    return <Bar data={chartData} />;
  };

  return (
    <div className="compare-countries-container">
      <h2 className="compare-countries-title">
        Compare COVID-19 Stats and Vaccinations
      </h2>
      <div className="compare-countries-inputs">
        <input
          type="text"
          value={country1}
          onChange={(e) => setCountry1(e.target.value)}
          placeholder="Enter first country"
          className="compare-countries-input"
        />
        <input
          type="text"
          value={country2}
          onChange={(e) => setCountry2(e.target.value)}
          placeholder="Enter second country"
          className="compare-countries-input"
        />
        <button
          onClick={handleCompare}
          className="compare-countries-button"
          disabled={loading}
        >
          {loading ? 'Comparing...' : 'Compare'}
        </button>
      </div>

      {loading && (
        <div className="compare-countries-loader">
          <div className="loader-spinner"></div>
          <p>Fetching comparison data...</p>
        </div>
      )}

      {error && <p className="compare-countries-error">{error}</p>}

      <div className={`compare-results-container ${showResults ? 'visible' : ''}`}>
        {covidData && (
          <>
            <div className="compare-countries-section">
              <div className="compare-countries-chart-container">
                <div className="compare-countries-chart">
                  <h3 className="compare-countries-chart-title">Case Statistics Comparison</h3>
                  {renderCovidChart()}
                </div>
              </div>
              <div className="compare-countries-info-container">
                <div className="compare-countries-info">
                  <div className="compare-countries-stats">
                    {Object.entries(covidData).map(([country, stats]) => (
                      <div key={country} className="compare-countries-stat-card">
                        <h3>{country}</h3>
                        <ul className="compare-countries-stat-list">
                          <li>
                            <strong>Cases:</strong> {stats.cases.toLocaleString()}
                          </li>
                          <li>
                            <strong>Deaths:</strong> {stats.deaths.toLocaleString()}
                          </li>
                          <li>
                            <strong>Recovered:</strong> {stats.recovered.toLocaleString()}
                          </li>
                          <li>
                            <strong>Population:</strong> {stats.population.toLocaleString()}
                          </li>
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="compare-countries-insights">
                    <h4>Insights:</h4>
                    <ul className="compare-countries-insights-list">
                      {['cases', 'deaths', 'recovered', 'population'].map((metric) => {
                        const countryA = Object.keys(covidData)[0];
                        const countryB = Object.keys(covidData)[1];
                        return (
                          <li key={metric}>
                            {getComparisonText(
                              covidData[countryA][metric],
                              covidData[countryB][metric],
                              metric.charAt(0).toUpperCase() + metric.slice(1),
                              countryA,
                              countryB
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div className="newspaper-divider">
              <span className="divider-text">✻ ✻ ✻</span>
            </div>
          </>
        )}

        {vaccineData && (
          <>
            <div className="compare-countries-section">
              <div className="compare-countries-chart-container">
                <div className="compare-countries-chart">
                  <h3 className="compare-countries-chart-title">Vaccination Comparison</h3>
                  {renderVaccineBarChart()}
                </div>
              </div>
              <div className="compare-countries-info-container">
                <div className="compare-countries-info">
                  <div className="compare-countries-stats">
                    {Object.entries(vaccineData).map(([country, stats]) => (
                      <div key={country} className="compare-countries-stat-card">
                        <h3>{country}</h3>
                        <ul className="compare-countries-stat-list">
                          <li>
                            <strong>Vaccinated:</strong> {stats.vaccinated.toLocaleString()}
                          </li>
                          <li>
                            <strong>Unvaccinated:</strong> {stats.unvaccinated.toLocaleString()}
                          </li>
                          <li>
                            <strong>Total Doses:</strong> {stats.total_doses.toLocaleString()}
                          </li>
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="compare-countries-insights">
                    <h4>Insights:</h4>
                    <ul className="compare-countries-insights-list">
                      {['vaccinated', 'unvaccinated', 'total_doses'].map((metric) => {
                        const countryA = Object.keys(vaccineData)[0];
                        const countryB = Object.keys(vaccineData)[1];
                        const label = metric
                          .split('_')
                          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                          .join(' ');
                        return (
                          <li key={metric}>
                            {getComparisonText(
                              vaccineData[countryA][metric],
                              vaccineData[countryB][metric],
                              label,
                              countryA,
                              countryB
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div className="newspaper-divider">
              <span className="divider-text">✻ ✻ ✻</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CompareCountries;