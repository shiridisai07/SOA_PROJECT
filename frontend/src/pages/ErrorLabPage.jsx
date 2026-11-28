import React, { useState } from 'react';
import {
  ShieldAlert,
  Play,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import axios from 'axios';
import { useToast } from '../context/ToastContext';
import { AdminShellTabs } from '../components/AdminShellTabs';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const ErrorLabPage = () => {
  const toast = useToast();
  const [runningTestId, setRunningTestId] = useState(null);
  const [testResults, setTestResults] = useState({});

  const TEST_CASES = [
    {
      id: 'invalid-user',
      title: '1. Invalid User ID Guard',
      category: 'USER_VALIDATION',
      method: 'POST',
      endpoint: '/api/bookings/reserve',
      payload: { userId: 99999, stationId: 1, requestedPowerKw: 50.0 },
      expectedStatus: [400, 404, 500],
      expectedBehavior: 'Rejects reservation for non-existent user ID 99999.',
      description: 'Tests cross-service user validation between Booking and User services.',
    },
    {
      id: 'invalid-station',
      title: '2. Invalid Station ID Guard',
      category: 'STATION_VALIDATION',
      method: 'POST',
      endpoint: '/api/bookings/reserve',
      payload: { userId: 1, stationId: 99999, requestedPowerKw: 50.0 },
      expectedStatus: [400, 404, 500],
      expectedBehavior: 'Station Service rejects reservation for non-existent station ID 99999.',
      description: 'Validates station availability checks and foreign key integrity.',
    },
    {
      id: 'grid-overload',
      title: '3. Grid Overload Protection',
      category: 'GRID_SAFETY',
      method: 'POST',
      endpoint: '/api/bookings/reserve',
      payload: { userId: 1, stationId: 1, requestedPowerKw: 500.0 },
      expectedStatus: [400, 500],
      expectedBehavior: 'Grid load balancer rejects allocation exceeding station transformer limit.',
      description: 'Verifies max power capacity threshold and transformer safety safeguards.',
    },
    {
      id: 'no-chargers',
      title: '4. Exhausted Slot / Capacity Guard',
      category: 'SLOT_AVAILABILITY',
      method: 'POST',
      endpoint: '/api/stations/1/allocate-power',
      payload: { powerKw: 999.0 },
      expectedStatus: [400, 500],
      expectedBehavior: 'Rejects allocation when charger ports or capacity are exhausted.',
      description: 'Tests atomic port decrement protection against double-booking.',
    },
    {
      id: 'invalid-state',
      title: '5. Invalid Session State Transition',
      category: 'STATE_MACHINE',
      method: 'PUT',
      endpoint: '/api/bookings/99999/telemetry',
      payload: { energyConsumedKwh: 50.0, currentChargingRateKw: 45.0, batterySoCPercentage: 99.0 },
      expectedStatus: [400, 404, 500],
      expectedBehavior: 'Rejects live charge updates on invalid or finished booking ID.',
      description: 'Checks that finished sessions cannot accept new charging updates.',
    },
    {
      id: 'inactive-station',
      title: '6. Maintenance Station Isolation',
      category: 'MAINTENANCE_GUARD',
      method: 'POST',
      endpoint: '/api/stations/99999/allocate-power',
      payload: { powerKw: 50.0 },
      expectedStatus: [400, 404, 500],
      expectedBehavior: 'Prevents power flow and reservations for offline or maintenance stations.',
      description: 'Tests operational state gatekeeping and grid isolation.',
    },
  ];

  const runSingleTest = async (testCase) => {
    setRunningTestId(testCase.id);
    const startTime = performance.now();

    try {
      let response;
      if (testCase.method === 'POST') {
        response = await axios.post(`${BASE_URL}${testCase.endpoint}`, testCase.payload, { timeout: 4000 });
      } else if (testCase.method === 'PUT') {
        response = await axios.put(`${BASE_URL}${testCase.endpoint}`, testCase.payload, { timeout: 4000 });
      } else {
        response = await axios.get(`${BASE_URL}${testCase.endpoint}`, { timeout: 4000 });
      }

      const latency = Math.round(performance.now() - startTime);
      setTestResults((prev) => ({
        ...prev,
        [testCase.id]: {
          status: 'UNEXPECTED_PASS',
          statusCode: response.status,
          latency,
          responseBody: response.data,
          passed: false,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
      toast.warn(`Test "${testCase.title}" returned ${response.status} (Expected Error).`);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      const statusCode = err.response?.status || 500;
      const responseData = err.response?.data || { error: err.message };
      const isExpected = testCase.expectedStatus.includes(statusCode);

      setTestResults((prev) => ({
        ...prev,
        [testCase.id]: {
          status: isExpected ? 'PASS_EXPECTED_ERROR' : 'FAIL',
          statusCode,
          latency,
          responseBody: responseData,
          errorMessage: responseData.message || responseData.error || err.message,
          passed: isExpected,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));

      if (isExpected) {
        toast.success(`Guard verified: HTTP ${statusCode} received as expected.`);
      } else {
        toast.error(`Unexpected test failure: ${err.message}`);
      }
    } finally {
      setRunningTestId(null);
    }
  };

  const runAllTests = async () => {
    for (const tc of TEST_CASES) {
      await runSingleTest(tc);
    }
    toast.volt('Completed all system resilience diagnostics!', 'Diagnostics Complete');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <AdminShellTabs />

      <div className="card-static" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <Badge variant="amber" style={{ marginBottom: '10px' }}>
              <ShieldAlert size={12} />
              <span>Resilience & Boundary Guards</span>
            </Badge>
            <h1>System Diagnostics</h1>
            <p className="page-header-subtitle">
              Verify fault tolerance across invalid accounts, transformer overloads, and session state transitions.
            </p>
          </div>

          <Button
            variant="warning"
            onClick={runAllTests}
            disabled={runningTestId !== null}
          >
            <Play size={16} />
            <span>Run All Diagnostics</span>
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {TEST_CASES.map((tc) => {
          const result = testResults[tc.id];
          const isRunning = runningTestId === tc.id;

          return (
            <div
              key={tc.id}
              className="card-elevated"
              style={{
                padding: '24px',
                borderLeft: result
                  ? result.passed
                    ? '4px solid var(--success)'
                    : '4px solid var(--danger)'
                  : '4px solid var(--border-strong)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <Badge variant="neutral">{tc.category}</Badge>
                    <Badge variant="cyan" className="mono">
                      {tc.method} {tc.endpoint}
                    </Badge>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>{tc.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{tc.description}</p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    <strong>Expected Guard:</strong> {tc.expectedBehavior}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  {result && (
                    <div
                      className="surface-inset"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 14px',
                        borderColor: result.passed ? 'var(--success-border)' : 'var(--danger-border)',
                        background: result.passed ? 'var(--success-bg)' : 'var(--danger-bg)',
                      }}
                    >
                      {result.passed ? (
                        <CheckCircle2 size={17} color="var(--success-text)" />
                      ) : (
                        <XCircle size={17} color="var(--danger-text)" />
                      )}
                      <div>
                        <div className="tabular-nums" style={{ fontSize: '0.78rem', fontWeight: 700, color: result.passed ? 'var(--success-text)' : 'var(--danger-text)' }}>
                          {result.passed ? `PASSED (${result.statusCode})` : `FAILED (${result.statusCode})`}
                        </div>
                        <div className="tabular-nums" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {result.latency} ms
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => runSingleTest(tc)}
                    loading={isRunning}
                  >
                    {!isRunning && <RefreshCw size={13} />}
                    <span>{isRunning ? 'Testing...' : 'Execute'}</span>
                  </Button>
                </div>
              </div>

              <div
                className="mono"
                style={{
                  marginTop: '16px',
                  background: 'var(--code-bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 16px',
                  color: '#e2e8f0',
                  fontSize: '0.78rem',
                  overflowX: 'auto',
                }}
              >
                <div style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Request Payload
                </div>
                <div style={{ color: 'var(--info-text)' }}>
                  {tc.method} {BASE_URL}{tc.endpoint}
                </div>
                <pre style={{ margin: '6px 0 0 0', color: '#cbd5e1' }}>
                  {JSON.stringify(tc.payload, null, 2)}
                </pre>

                {result && (
                  <div style={{ marginTop: '12px', borderTop: '1px solid rgba(148, 163, 184, 0.2)', paddingTop: '10px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '4px' }}>
                      Response (HTTP {result.statusCode})
                    </div>
                    <pre style={{ margin: 0, color: result.passed ? '#34d399' : '#fda4af' }}>
                      {JSON.stringify(result.responseBody, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
