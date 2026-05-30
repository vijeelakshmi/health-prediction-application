import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, RadialBarChart, RadialBar
} from 'recharts';
import { FaChartPie, FaChartLine, FaExclamationTriangle, FaCheckCircle, FaHeartbeat } from 'react-icons/fa';

const RiskChart = ({ patients }) => {
  // Calculate risk distribution
  const getRiskLevel = (remark) => {
    if (!remark) return 'Unknown';
    if (remark.includes('HIGH RISK')) return 'High';
    if (remark.includes('MODERATE RISK')) return 'Moderate';
    if (remark.includes('LOW RISK')) return 'Low';
    return 'Unknown';
  };

  const riskDistribution = useMemo(() => {
    const distribution = {
      High: { count: 0, color: '#ef4444', bg: '#fee2e2', icon: <FaExclamationTriangle /> },
      Moderate: { count: 0, color: '#f59e0b', bg: '#fed7aa', icon: <FaChartLine /> },
      Low: { count: 0, color: '#10b981', bg: '#d1fae5', icon: <FaCheckCircle /> },
      Unknown: { count: 0, color: '#9ca3af', bg: '#f3f4f6', icon: <FaHeartbeat /> }
    };
    
    patients.forEach(patient => {
      const risk = getRiskLevel(patient.remarks);
      if (distribution[risk]) {
        distribution[risk].count++;
      } else {
        distribution.Unknown.count++;
      }
    });
    
    return distribution;
  }, [patients]);

  const pieData = useMemo(() => 
    Object.entries(riskDistribution)
      .filter(([_, data]) => data.count > 0)
      .map(([name, data]) => ({ 
        name, 
        value: data.count,
        color: data.color,
        percentage: patients.length > 0 ? ((data.count / patients.length) * 100).toFixed(1) : 0
      })),
    [riskDistribution, patients.length]
  );

  // Calculate average values by risk level
  const avgData = useMemo(() => {
    const riskGroups = {
      High: { glucose: 0, haemoglobin: 0, cholesterol: 0, count: 0 },
      Moderate: { glucose: 0, haemoglobin: 0, cholesterol: 0, count: 0 },
      Low: { glucose: 0, haemoglobin: 0, cholesterol: 0, count: 0 }
    };
    
    patients.forEach(patient => {
      const risk = getRiskLevel(patient.remarks);
      if (riskGroups[risk]) {
        riskGroups[risk].glucose += patient.glucose;
        riskGroups[risk].haemoglobin += patient.haemoglobin;
        riskGroups[risk].cholesterol += patient.cholesterol;
        riskGroups[risk].count++;
      }
    });
    
    return ['High', 'Moderate', 'Low']
      .filter(risk => riskGroups[risk].count > 0)
      .map(risk => ({
        risk,
        glucose: (riskGroups[risk].glucose / riskGroups[risk].count).toFixed(1),
        haemoglobin: (riskGroups[risk].haemoglobin / riskGroups[risk].count).toFixed(1),
        cholesterol: (riskGroups[risk].cholesterol / riskGroups[risk].count).toFixed(1),
        count: riskGroups[risk].count
      }));
  }, [patients]);

  // Timeline data (last 7 patients)
  const timelineData = useMemo(() => {
    return [...patients]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 7)
      .reverse()
      .map(p => ({
        name: p.full_name.split(' ')[0],
        glucose: p.glucose,
        haemoglobin: p.haemoglobin,
        cholesterol: p.cholesterol,
      }));
  }, [patients]);

  // Health metrics summary
  const healthMetrics = useMemo(() => {
    if (patients.length === 0) return null;
    
    const avgGlucose = patients.reduce((sum, p) => sum + p.glucose, 0) / patients.length;
    const avgHb = patients.reduce((sum, p) => sum + p.haemoglobin, 0) / patients.length;
    const avgChol = patients.reduce((sum, p) => sum + p.cholesterol, 0) / patients.length;
    
    return {
      glucose: avgGlucose.toFixed(1),
      haemoglobin: avgHb.toFixed(1),
      cholesterol: avgChol.toFixed(1),
      totalPatients: patients.length,
      highRiskCount: riskDistribution.High.count,
      moderateRiskCount: riskDistribution.Moderate.count,
      lowRiskCount: riskDistribution.Low.count
    };
  }, [patients, riskDistribution]);

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value} {entry.unit || ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (patients.length === 0) {
    return (
      <div className="empty-charts">
        <FaHeartbeat className="empty-icon" />
        <h3>No Data Available</h3>
        <p>Add patient records to see health analytics</p>
      </div>
    );
  }

  return (
    <div className="risk-charts">
      {/* Summary Cards */}
      <div className="metrics-summary">
        <div className="metric-card total">
          <div className="metric-icon">👥</div>
          <div className="metric-info">
            <span className="metric-value">{healthMetrics.totalPatients}</span>
            <span className="metric-label">Total Patients</span>
          </div>
        </div>
        <div className="metric-card high">
          <div className="metric-icon">🔴</div>
          <div className="metric-info">
            <span className="metric-value">{healthMetrics.highRiskCount}</span>
            <span className="metric-label">High Risk</span>
          </div>
        </div>
        <div className="metric-card moderate">
          <div className="metric-icon">🟠</div>
          <div className="metric-info">
            <span className="metric-value">{healthMetrics.moderateRiskCount}</span>
            <span className="metric-label">Moderate Risk</span>
          </div>
        </div>
        <div className="metric-card low">
          <div className="metric-icon">🟢</div>
          <div className="metric-info">
            <span className="metric-value">{healthMetrics.lowRiskCount}</span>
            <span className="metric-label">Low Risk</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Risk Distribution Pie Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <FaChartPie className="chart-icon" />
            <h3>Risk Distribution</h3>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percentage }) => `${name}\n${percentage}%`}
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="white" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span className="legend-text">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Average Markers by Risk Level */}
        <div className="chart-card">
          <div className="chart-header">
            <FaChartLine className="chart-icon" />
            <h3>Average Markers by Risk Level</h3>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={avgData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="risk" tick={{ fill: '#374151' }} />
                <YAxis tick={{ fill: '#374151' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar 
                  dataKey="glucose" 
                  fill="#3b82f6" 
                  name="Glucose (mg/dL)"
                  radius={[8, 8, 0, 0]}
                />
                <Bar 
                  dataKey="cholesterol" 
                  fill="#ef4444" 
                  name="Cholesterol (mg/dL)"
                  radius={[8, 8, 0, 0]}
                />
                <Bar 
                  dataKey="haemoglobin" 
                  fill="#10b981" 
                  name="Haemoglobin (g/dL)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patient Timeline */}
        <div className="chart-card full-width">
          <div className="chart-header">
            <FaChartLine className="chart-icon" />
            <h3>Patient Health Markers Timeline</h3>
            <span className="chart-subtitle">Last 7 patients</span>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={timelineData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fill: '#374151' }} />
                <YAxis tick={{ fill: '#374151' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="glucose" 
                  stroke="#3b82f6" 
                  name="Glucose (mg/dL)"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cholesterol" 
                  stroke="#ef4444" 
                  name="Cholesterol (mg/dL)"
                  strokeWidth={3}
                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="haemoglobin" 
                  stroke="#10b981" 
                  name="Haemoglobin (g/dL)"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Health Insights */}
      <div className="insights-card">
        <h3> Key Health Insights</h3>
        <div className="insights-grid">
          <div className="insight-item">
            <span className="insight-label">Average Glucose</span>
            <span className="insight-value" style={{ color: healthMetrics.glucose > 100 ? '#f59e0b' : '#10b981' }}>
              {healthMetrics.glucose} mg/dL
            </span>
            <span className="insight-status">
              {healthMetrics.glucose > 100 ? ' Above normal' : ' Normal range'}
            </span>
          </div>
          <div className="insight-item">
            <span className="insight-label">Average Haemoglobin</span>
            <span className="insight-value" style={{ color: healthMetrics.haemoglobin < 12 ? '#ef4444' : '#10b981' }}>
              {healthMetrics.haemoglobin} g/dL
            </span>
            <span className="insight-status">
              {healthMetrics.haemoglobin < 12 ? ' Below normal' : ' Normal range'}
            </span>
          </div>
          <div className="insight-item">
            <span className="insight-label">Average Cholesterol</span>
            <span className="insight-value" style={{ color: healthMetrics.cholesterol > 200 ? '#ef4444' : '#10b981' }}>
              {healthMetrics.cholesterol} mg/dL
            </span>
            <span className="insight-status">
              {healthMetrics.cholesterol > 200 ? ' Above normal' : ' Normal range'}
            </span>
          </div>
          <div className="insight-item">
            <span className="insight-label">Risk Assessment</span>
            <span className="insight-value">
              {((healthMetrics.highRiskCount / healthMetrics.totalPatients) * 100).toFixed(1)}%
            </span>
            <span className="insight-status">Patients at high risk</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskChart;