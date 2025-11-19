# Technical Documentation - Economic Growth Analyzer

## Architecture Overview

### Component Hierarchy

```
App.tsx
├── EconomicDataProvider (Context)
│   ├── Sidebar
│   ├── Header
│   └── Main Content
│       ├── Dashboard
│       ├── VisualizationPanel
│       ├── ForecastingSection
│       ├── DataUpload
│       └── InsightsGenerator
```

## State Management

### Context API Structure

**EconomicDataContext.tsx**

```typescript
interface EconomicDataContextType {
  data: EconomicDataPoint[];           // All economic data
  setData: (data: EconomicDataPoint[]) => void;
  selectedCountries: string[];          // Currently selected for viz
  setSelectedCountries: (countries: string[]) => void;
  availableCountries: string[];         // Unique country list
  uploadedDatasets: any[];              // Upload history
  addUploadedDataset: (dataset: any) => void;
}
```

### Data Flow

1. **Initial Load**: Data loaded from localStorage or defaults to sample data
2. **User Upload**: CSV parsed → Preview → User confirms → Merged with existing data
3. **State Update**: Context updates → All consuming components re-render
4. **Persistence**: Data automatically saved to localStorage on changes

## Core Algorithms

### 1. Linear Regression (Forecasting)

**Location**: `/utils/forecasting.ts`

**Function**: `linearRegression(xValues, yValues)`

**Implementation**:
```typescript
// Ordinary Least Squares (OLS) method
slope = (n * Σxy - Σx * Σy) / (n * Σx² - (Σx)²)
intercept = (Σy - slope * Σx) / n

// R-squared calculation
R² = 1 - (SS_residual / SS_total)

// Standard error
SE = √(Σ(y - ŷ)² / (n - 2))
```

**Usage**:
```typescript
const { slope, intercept, rSquared, stdError } = 
  linearRegression([2020, 2021, 2022], [2.5, 3.1, 2.8]);
```

### 2. Forecast Generation

**Function**: `generateForecast(years, values, forecastYears)`

**Steps**:
1. Perform linear regression on historical data
2. Calculate fitted values for historical years
3. Project future values using regression equation
4. Compute confidence intervals using prediction interval formula
5. Return combined historical + forecast data

**Confidence Interval Formula**:
```
Margin = SE * z * √(1 + 1/n + (x - x̄)² / Σ(xᵢ - x̄)²)
```
Where z = 1.96 for 95% confidence

### 3. Data Processing

**Location**: `/utils/dataProcessing.ts`

**CSV Parsing**:
```typescript
parseCSV(text: string) → EconomicDataPoint[]
```
- Splits by newlines and commas
- Validates headers (year, country required)
- Parses numeric values (gdp, inflation, unemployment)
- Returns structured array

**Data Validation**:
```typescript
validateDataPoint(data) → { valid: boolean, errors: string[] }
```
Checks:
- Year: 1900-2100
- Country: Non-empty string
- GDP: -100% to 100%
- Inflation: -50% to 1000%
- Unemployment: 0% to 100%

**Merging Strategy**:
```typescript
mergeData(existing, new) → merged[]
```
- Identifies duplicates by (year, country) tuple
- Replaces existing records with new data
- Appends non-duplicate records
- Maintains referential integrity

## Component Details

### Dashboard Component

**Purpose**: Global economic overview

**Key Features**:
- Calculates averages across all countries for latest year
- Identifies top 3 performers by GDP growth
- Renders 4 metric cards with gradients
- Shows 5-year global trends chart
- Displays top countries bar chart
- Lists country snapshots with details

**Performance Optimizations**:
- Memoized calculations using useMemo
- Filtered data cached
- Charts use ResponsiveContainer for dynamic sizing

### VisualizationPanel Component

**Purpose**: Interactive multi-country comparison

**State Management**:
```typescript
const [chartType, setChartType] = useState<"line" | "bar" | "scatter">();
const [metric, setMetric] = useState<"gdp" | "inflation" | "unemployment">();
```

**Data Transformation**:
1. Filter by selected countries
2. Group by year
3. Pivot to create year → countries structure
4. Render appropriate chart type

**Event Highlighting**:
- ReferenceLine at x="2020" marks pandemic
- Configurable for other significant events

### ForecastingSection Component

**Purpose**: GDP growth prediction

**Algorithm Flow**:
1. Filter data for selected country
2. Extract years and GDP values
3. Run linear regression
4. Generate forecast points
5. Calculate widening confidence intervals
6. Render combined chart with actual + forecast

**Visual Elements**:
- Solid green line: Actual historical data
- Dashed blue line: Forecast
- Shaded area: 95% confidence interval
- Dots on forecast line: Future predictions

**Statistical Display**:
- Current GDP growth
- Average forecast over period
- Trend direction (growth/decline)
- Detailed table with bounds

### DataUpload Component

**Purpose**: CSV file management

**Upload Flow**:
```
User selects file
  ↓
Validate file type (.csv)
  ↓
Read file as text
  ↓
Parse CSV with error handling
  ↓
Show preview (first 10 rows)
  ↓
User clicks "Apply"
  ↓
Merge with main dataset
  ↓
Save to localStorage
  ↓
Update context
```

**Error Handling**:
- Invalid file type → Error alert
- Missing columns → Error with details
- Invalid data → Warning, skip row
- Success → Success alert with count

**Upload History**:
- Stores metadata: name, date, record count, countries
- Persists to localStorage
- Displays in chronological order

### InsightsGenerator Component

**Purpose**: AI-powered pattern detection

**Insight Categories**:
1. **Positive**: GDP growth, unemployment decrease, recovery
2. **Negative**: GDP decline, unemployment increase, contraction
3. **Warning**: High inflation, economic stress
4. **Neutral**: General observations

**Analysis Logic**:
```typescript
// GDP Change Detection
if (Math.abs(gdpChange) > 1%) {
  → Generate insight with type based on direction
}

// Inflation Warning
if (inflation > 5%) {
  → Generate warning insight
}

// Unemployment Trend
if (Math.abs(unemploymentChange) > 0.5%) {
  → Generate positive/negative insight
}

// Pandemic Recovery
if (2020 GDP < 0 && post-2020 average > 2%) {
  → Generate recovery insight
}
```

**Export Functionality**:
- Formats insights as plain text
- Creates downloadable .txt file
- Includes metadata (country, year, metric)

## World Bank API Integration

**Location**: `/api/worldBankAPI.ts`

### Available Endpoints

**Fetch Single Indicator**:
```typescript
fetchWorldBankIndicator(countryCode, indicator, startYear, endYear)
```
Example:
```typescript
const gdpData = await fetchWorldBankIndicator("US", "NY.GDP.MKTP.KD.ZG", 2015, 2024);
```

**Fetch Complete Economic Data**:
```typescript
fetchCountryEconomicData(countryName, startYear, endYear)
```
- Fetches GDP, inflation, unemployment in parallel
- Combines data by year
- Returns structured EconomicDataPoint[]

**Fetch Multiple Countries**:
```typescript
fetchMultipleCountries(countries[], startYear, endYear)
```
- Uses Promise.all for parallel requests
- Flattens results into single array

### API Response Format

World Bank API returns: `[metadata, data]`

Data structure:
```json
[
  {
    "indicator": { "id": "NY.GDP.MKTP.KD.ZG", "value": "GDP growth" },
    "country": { "id": "US", "value": "United States" },
    "date": "2023",
    "value": 2.5
  }
]
```

### Rate Limiting Considerations

- Default: 120 requests per minute
- Implement exponential backoff for retries
- Cache results in localStorage
- Batch requests when possible

## Data Persistence

### LocalStorage Strategy

**Keys**:
- `economicData`: Main dataset (EconomicDataPoint[])
- `uploadedDatasets`: Upload history metadata

**Save Triggers**:
- Context data change (useEffect)
- Upload completion
- Manual data edits

**Load Strategy**:
- On mount: Try localStorage, fallback to initial data
- Parse JSON with error handling
- Validate structure before using

**Size Management**:
- Monitor localStorage usage
- Implement data pruning for old records
- Warn user when approaching limits (~5MB)

## Performance Optimizations

### 1. Memoization

```typescript
const avgGDP = useMemo(() => 
  latestData.reduce((sum, d) => sum + d.gdp, 0) / latestData.length,
  [latestData]
);
```

### 2. Lazy Calculation

- Insights generated only when tab is active
- Charts render only when visible
- Data filtering deferred until needed

### 3. Debouncing

- File upload progress throttled
- Chart re-renders debounced on resize
- Search inputs debounced (300ms)

### 4. Code Splitting

- Each view lazy loaded
- Recharts loaded only when chart rendered
- Icons loaded on-demand

## Testing Strategy

### Unit Tests (Recommended)

**Forecasting**:
```typescript
test('linearRegression calculates correct slope', () => {
  const result = linearRegression([0, 1, 2], [0, 2, 4]);
  expect(result.slope).toBe(2);
  expect(result.intercept).toBe(0);
});
```

**Data Processing**:
```typescript
test('parseCSV handles valid data', () => {
  const csv = "year,country,gdp\n2023,US,2.5";
  const result = parseCSV(csv);
  expect(result).toHaveLength(1);
  expect(result[0].gdp).toBe(2.5);
});
```

### Integration Tests

- Upload CSV → Verify context update → Check chart render
- Generate insights → Verify categories → Test export
- Create forecast → Validate calculations → Check chart

## Deployment Considerations

### Environment Variables

```env
VITE_WORLD_BANK_API_KEY=optional_if_using_paid_tier
VITE_API_BASE_URL=https://api.worldbank.org/v2
```

### Build Optimization

```bash
# Build for production
npm run build

# Analyze bundle size
npm run analyze

# Enable compression
# Add gzip/brotli to server config
```

### Browser Compatibility

**Minimum Requirements**:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Polyfills Needed**:
- None (uses modern ES6+)

### Security Considerations

1. **CSV Upload**:
   - Validate file size (< 10MB)
   - Sanitize file names
   - Check MIME type
   - Parse in try-catch

2. **XSS Prevention**:
   - React auto-escapes
   - Validate all inputs
   - No dangerouslySetInnerHTML

3. **API Keys**:
   - Never expose in client code
   - Use environment variables
   - Implement backend proxy for production

## Troubleshooting

### Common Issues

**1. Data Not Persisting**:
- Check localStorage quota
- Verify JSON.stringify/parse
- Clear browser cache

**2. Charts Not Rendering**:
- Check ResponsiveContainer parent has height
- Verify data structure matches expected format
- Check console for Recharts errors

**3. Forecast Inaccurate**:
- Ensure sufficient historical data (min 5 years)
- Check for outliers in data
- Verify linear trend assumption holds

**4. Upload Fails**:
- Validate CSV format exactly matches template
- Check file encoding (UTF-8)
- Ensure no special characters in country names

## Future Architecture

### Recommended Backend Stack

**Option 1: Node.js + Express**
```
Frontend → REST API → PostgreSQL
                   → Redis (cache)
```

**Option 2: Python Flask**
```
Frontend → Flask API → MongoDB
                    → Celery (tasks)
```

### Database Schema

**PostgreSQL Example**:
```sql
CREATE TABLE economic_data (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  country VARCHAR(100) NOT NULL,
  gdp DECIMAL(5,2),
  inflation DECIMAL(5,2),
  unemployment DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(year, country)
);

CREATE INDEX idx_country_year ON economic_data(country, year);
```

### API Endpoints (Proposed)

```
GET    /api/data              # Get all data
GET    /api/data/:country     # Get country data
POST   /api/data              # Upload new data
PUT    /api/data/:id          # Update record
DELETE /api/data/:id          # Delete record
GET    /api/forecast/:country # Get forecast
GET    /api/insights          # Get AI insights
```

## Code Quality

### ESLint Rules

```json
{
  "rules": {
    "no-console": "warn",
    "prefer-const": "error",
    "no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

### Code Standards

- TypeScript strict mode
- Functional components only
- Custom hooks for reusable logic
- Prop types for all components
- JSDoc comments for utilities
- Consistent naming (camelCase for functions, PascalCase for components)

## Monitoring & Analytics

### Recommended Tools

1. **Error Tracking**: Sentry
2. **Analytics**: Google Analytics / Plausible
3. **Performance**: Web Vitals
4. **Logging**: Console (dev), CloudWatch (prod)

### Key Metrics to Track

- Page load time
- Chart render time
- Upload success rate
- API response times
- User engagement (charts viewed, forecasts generated)
- Error rates by component

---

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Maintainer**: Development Team
