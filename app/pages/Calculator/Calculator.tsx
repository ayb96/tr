import { useMemo, useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Grid,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  Checkbox,
  FormControlLabel,
} from '@mui/material';

/* =========================
   INSTRUMENT CONFIG
========================= */
const INSTRUMENTS = {
  EURUSD: { label: 'EURUSD', pipSize: 0.0001, pipValue: 10, type: 'forex' },
  USDJPY: { label: 'USDJPY', pipSize: 0.01, pipValue: 9.1, type: 'forex' },
  XAUUSD: { label: 'Gold (XAUUSD)', pipSize: 0.01, pipValue: 1, type: 'gold' },
};

type InstrumentKey = keyof typeof INSTRUMENTS;

const CalculatorPage = () => {
  /* =========================
     STATE
  ========================== */
  const [market, setMarket] = useState<'forex' | 'stock'>('forex');
  const [instrument, setInstrument] = useState<InstrumentKey>('EURUSD');
  const [direction, setDirection] = useState<'buy' | 'sell'>('buy');

  const [accountBalance, setAccountBalance] = useState(500);
  const [riskPercent, setRiskPercent] = useState(2);

  const [entryPrice, setEntryPrice] = useState(3000);
  const [stopLoss, setStopLoss] = useState(2900);
  const [takeProfit, setTakeProfit] = useState(3100);

  const [atr, setAtr] = useState(0);
  const [atrMultiplier, setAtrMultiplier] = useState(0.5);

  const [trendAligned, setTrendAligned] = useState(false);
  const [structureConfirmed, setStructureConfirmed] = useState(false);

  const [lossStreak, setLossStreak] = useState(0);
  const [dailyLoss, setDailyLoss] = useState(0);

  // Spread input
  const [spread, setSpread] = useState(0); // in price units

  const maxDailyLoss = accountBalance * 0.02;
  const effectiveRiskPercent = lossStreak >= 3 ? riskPercent / 2 : riskPercent;

  /* =========================
     CORE RISK
  ========================== */
  const riskAmount = useMemo(
    () => accountBalance * (effectiveRiskPercent / 100),
    [accountBalance, effectiveRiskPercent],
  );

  /* =========================
     DIRECTION VALIDATION
  ========================== */
  const isValidSL = useMemo(
    () => (direction === 'buy' ? stopLoss < entryPrice : stopLoss > entryPrice),
    [direction, stopLoss, entryPrice],
  );

  const isValidTP = useMemo(
    () => (direction === 'buy' ? takeProfit > entryPrice : takeProfit < entryPrice),
    [direction, takeProfit, entryPrice],
  );

  const stopDistancePrice = useMemo(() => {
    if (!isValidSL) return 0;
    return Math.abs(entryPrice - stopLoss) + spread; // include spread
  }, [entryPrice, stopLoss, isValidSL, spread]);

  const isGold = INSTRUMENTS[instrument].type === 'gold';
  const pipSize = INSTRUMENTS[instrument].pipSize;
  const pipValue = INSTRUMENTS[instrument].pipValue;

  /* =========================
     ATR BUFFERED STOP LOSS
  ========================== */
  const atrBuffer = atr * atrMultiplier;
  const finalSL = useMemo(() => {
    if (!isValidSL) return stopLoss;
    if (direction === 'buy') return stopLoss - atrBuffer;
    return stopLoss + atrBuffer;
  }, [stopLoss, atrBuffer, direction, isValidSL]);

  /* =========================
     POINTS / PIPS
  ========================== */
  const stopPoints = useMemo(() => stopDistancePrice / pipSize, [stopDistancePrice, pipSize]);
  const tpPoints = useMemo(
    () => (isValidTP ? Math.abs(takeProfit - entryPrice) / pipSize : 0),
    [takeProfit, entryPrice, pipSize, isValidTP],
  );

  /* =========================
     LOT / POSITION SIZE
  ========================== */
  const lotSize = useMemo(
    () => (stopPoints > 0 ? riskAmount / (stopPoints * pipValue) : 0),
    [riskAmount, stopPoints, pipValue],
  );

  const shares = useMemo(
    () => (stopDistancePrice > 0 ? riskAmount / stopDistancePrice : 0),
    [riskAmount, stopDistancePrice],
  );

  /* =========================
     PROFIT & RISK-REWARD
  ========================== */
  const forexProfit = useMemo(() => tpPoints * pipValue * lotSize, [tpPoints, pipValue, lotSize]);
  const forexRR = useMemo(
    () => (riskAmount > 0 ? forexProfit / riskAmount : 0),
    [forexProfit, riskAmount],
  );

  const stockProfit = useMemo(
    () => (isValidTP ? (takeProfit - entryPrice) * shares : 0),
    [takeProfit, entryPrice, shares, isValidTP],
  );
  const stockRR = useMemo(
    () => (riskAmount > 0 ? stockProfit / riskAmount : 0),
    [stockProfit, riskAmount],
  );

  /* =========================
     CHECKS
  ========================== */
  const tradingLocked = dailyLoss >= maxDailyLoss;
  const isRRValid = forexRR >= 2 || stockRR >= 2;
  const checklistPassed = isRRValid && !tradingLocked;

  return (
    <Container maxWidth='md' sx={{ mt: 4 }}>
      <Typography variant='h4' align='center' gutterBottom>
        Day Trading Risk Calculator
      </Typography>

      <ToggleButtonGroup
        value={market}
        exclusive
        onChange={(_, v) => v && setMarket(v)}
        sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}
      >
        <ToggleButton value='forex'>Forex / Gold</ToggleButton>
        <ToggleButton value='stock'>Stock</ToggleButton>
      </ToggleButtonGroup>

      {/* ACCOUNT */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant='h6'>Account</Typography>
          <Grid container spacing={2} mt={1}>
            <Grid sx={{ xs: 6 }}>
              <TextField
                label='Account Balance ($)'
                type='number'
                fullWidth
                value={accountBalance}
                onChange={(e) => setAccountBalance(+e.target.value)}
              />
            </Grid>
            <Grid sx={{ xs: 6 }}>
              <TextField
                label='Risk % per Trade'
                type='number'
                fullWidth
                value={riskPercent}
                onChange={(e) => setRiskPercent(+e.target.value)}
              />
            </Grid>
          </Grid>
          <Typography sx={{ mt: 1 }}>
            Effective Risk Amount: <b>${riskAmount.toFixed(2)}</b>
          </Typography>
          {lossStreak >= 3 && (
            <Typography color='error'>Risk reduced due to losing streak</Typography>
          )}
          {tradingLocked && (
            <Typography color='error'>Daily loss limit reached — Trading locked</Typography>
          )}
        </CardContent>
      </Card>

      {/* TRADE INPUTS */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant='h6'>Trade Inputs</Typography>

          <ToggleButtonGroup
            value={direction}
            exclusive
            onChange={(_, v) => v && setDirection(v)}
            sx={{ my: 2 }}
          >
            <ToggleButton value='buy'>BUY</ToggleButton>
            <ToggleButton value='sell'>SELL</ToggleButton>
          </ToggleButtonGroup>

          <Grid container spacing={2}>
            <Grid sx={{ xs: 4 }}>
              <TextField
                label='Entry Price'
                type='number'
                fullWidth
                value={entryPrice}
                onChange={(e) => setEntryPrice(+e.target.value)}
              />
            </Grid>
            <Grid sx={{ xs: 6 }}>
              <TextField
                label='Stop Loss'
                type='number'
                fullWidth
                value={stopLoss}
                onChange={(e) => setStopLoss(+e.target.value)}
              />
            </Grid>
            <Grid sx={{ xs: 4 }}>
              <TextField
                label='Take Profit'
                type='number'
                fullWidth
                value={takeProfit}
                onChange={(e) => setTakeProfit(+e.target.value)}
              />
            </Grid>
          </Grid>

          {!isValidSL && (
            <Typography color='error' sx={{ mt: 1 }}>
              Stop Loss invalid for trade direction
            </Typography>
          )}
          {!isValidTP && (
            <Typography color='error' sx={{ mt: 1 }}>
              Take Profit invalid for trade direction
            </Typography>
          )}

          <Divider sx={{ my: 2 }} />

          <Typography variant='subtitle1'>ATR Settings</Typography>
          <Grid container spacing={2} mt={1}>
            <Grid sx={{ xs: 4 }}>
              <TextField
                label='ATR Value'
                type='number'
                fullWidth
                value={atr}
                onChange={(e) => setAtr(+e.target.value)}
              />
            </Grid>
            <Grid sx={{ xs: 4 }}>
              <TextField
                label='ATR Multiplier'
                type='number'
                fullWidth
                value={atrMultiplier}
                onChange={(e) => setAtrMultiplier(+e.target.value)}
              />
            </Grid>
            <Grid sx={{ xs: 4 }}>
              <TextField
                label='Spread'
                type='number'
                fullWidth
                value={spread}
                onChange={(e) => setSpread(+e.target.value)}
                helperText='Spread in price units (e.g., 0.0001 for EURUSD)'
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          <Typography variant='subtitle1'>Checklist</Typography>
          <FormControlLabel
            control={
              <Checkbox
                checked={trendAligned}
                onChange={(e) => setTrendAligned(e.target.checked)}
              />
            }
            label='Trend Aligned'
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={structureConfirmed}
                onChange={(e) => setStructureConfirmed(e.target.checked)}
              />
            }
            label='Structure Confirmed'
          />
        </CardContent>
      </Card>

      {/* RESULTS */}
      {market === 'forex' && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant='h6'>Forex / Gold Results</Typography>
            <Divider sx={{ my: 1 }} />
            <TextField
              select
              fullWidth
              label='Instrument'
              SelectProps={{ native: true }}
              sx={{ mb: 2 }}
              value={instrument}
              onChange={(e) => setInstrument(e.target.value as InstrumentKey)}
            >
              {Object.entries(INSTRUMENTS).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </TextField>

            <Typography>
              Final SL with ATR: <b>{finalSL.toFixed(2)}</b>
            </Typography>
            <Typography>
              Stop Distance:{' '}
              <b>
                {stopPoints.toFixed(1)} {isGold ? 'points' : 'pips'}
              </b>
            </Typography>
            <Typography>
              Lot Size: <b>{lotSize.toFixed(4)}</b>
            </Typography>
            {lotSize > 0 && lotSize < 0.01 && (
              <Typography color='error'>
                Lot size below broker minimum (0.01). Trade not executable.
              </Typography>
            )}
            <Typography>
              Spread: <b>{spread.toFixed(4)}</b>
            </Typography>
            <Typography>
              Potential Profit: <b>${forexProfit.toFixed(2)}</b>
            </Typography>
            <Typography>
              Risk : Reward = <b>1 : {forexRR.toFixed(2)}</b>
            </Typography>
            {!isRRValid && (
              <Typography color='error'>R:R below 1:2 — Trade not recommended</Typography>
            )}
            {!checklistPassed && (
              <Typography color='error'>Checklist not passed — Trade not allowed</Typography>
            )}
          </CardContent>
        </Card>
      )}

      {market === 'stock' && (
        <Card>
          <CardContent>
            <Typography variant='h6'>Stock Results</Typography>
            <Divider sx={{ my: 1 }} />
            <Typography>
              Shares: <b>{shares.toFixed(2)}</b>
            </Typography>
            <Typography>
              Potential Profit: <b>${stockProfit.toFixed(2)}</b>
            </Typography>
            <Typography>
              Risk : Reward = <b>1 : {stockRR.toFixed(2)}</b>
            </Typography>
            {!isRRValid && (
              <Typography color='error'>R:R below 1:2 — Trade not recommended</Typography>
            )}
            {!checklistPassed && (
              <Typography color='error'>Checklist not passed — Trade not allowed</Typography>
            )}
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default CalculatorPage;
