# User Flows

Complete guide to using the Chain Integration Assessment Tool for different user roles.

## Table of Contents

1. [Sales Person Flow](#sales-person-flow)
2. [Engineer Flow](#engineer-flow)
3. [CLI Mode](#cli-mode)
4. [Model Selection](#model-selection)
5. [Keyboard Shortcuts](#keyboard-shortcuts)

---

## Sales Person Flow

The sales view is optimized for quick assessments with business-focused metrics.

### Step 1: Enter Chain Name

1. Navigate to the main page
2. Type the blockchain name in the search box
3. Use autocomplete suggestions for common chains
4. Click **"Start Analysis"** or press **Enter**

```
Example chains: Berachain, Monad, Sei, Aptos, Sui
```

### Step 2: View Instant Results (< 1 second)

The rule-based assessment provides:

| Metric | Description |
|--------|-------------|
| **Complexity** | LOW / MEDIUM / HIGH integration difficulty |
| **Timeline** | Estimated weeks to complete |
| **Cost** | Engineering resource estimate |
| **Priority** | P0-P3 based on market opportunity |
| **Market Metrics** | TVL, rank, protocol count |

### Step 3: Understand the Results

**Complexity Levels:**
- 🟢 **LOW**: EVM-compatible, standard integration (2-4 weeks)
- 🟡 **MEDIUM**: Custom elements or newer ecosystem (4-8 weeks)
- 🔴 **HIGH**: Novel architecture or limited tooling (8-16 weeks)

**Priority Levels:**
- **P0**: Critical - Top market opportunity (>$5B TVL)
- **P1**: High - Strong opportunity ($1B-$5B TVL)
- **P2**: Medium - Growing ecosystem ($100M-$1B TVL)
- **P3**: Low - Early stage or niche (<$100M TVL)

### Step 4: Take Action

From the results page, you can:

1. **Export Summary**: Get a shareable PDF/text summary
2. **Generate Foundation Questions**: AI-generated questions for the chain's team
3. **Get Negotiation Tips**: Context-aware negotiation guidance
4. **Proceed to Technical Assessment**: Deep dive with engineering questionnaire

### Step 5: (Optional) Technical Deep Dive

If more detail is needed:
1. Click **"Detailed Technical Assessment"**
2. Upload the foundation's technical questionnaire
3. Get AI-powered analysis with historical context

---

## Engineer Flow

The developer view provides full transparency into the assessment process.

### Step 1: Switch to Developer Mode

1. Use the view toggle in the top-right corner
2. Select **"Developer"** view
3. All technical details become visible

### Step 2: View Debug Information

**Available Debug Panels:**

| Panel | Contents |
|-------|----------|
| **System Prompt** | Full prompt sent to AI model |
| **User Prompt** | Formatted assessment request |
| **Input Data** | All form data and chain info |
| **API Calls** | Request/response details |
| **Response Stream** | Raw streaming output |
| **Performance** | Timing and token usage |

### Step 3: Technical Form Details

The technical assessment form includes:

```
┌─ Basic Info ─────────────────────────────┐
│ Chain Name:        [text]                │
│ Chain Type:        [EVM/Cosmos/Custom/...] │
│ Ticker Symbol:     [text]                │
│ Chain ID:          [text]                │
└──────────────────────────────────────────┘

┌─ Technical Details ──────────────────────┐
│ Framework Details: [textarea]            │
│ SDK Availability:  [textarea]            │
│ Signing Algorithm: [text]                │
│ Token Standards:   [multi-select]        │
└──────────────────────────────────────────┘

┌─ Infrastructure ─────────────────────────┐
│ RPC URL:           [url]                 │
│ Explorer URL:      [url]                 │
│ GitHub Repo:       [url]                 │
│ Node/RPC Status:   [Stable/Unstable/...]│
└──────────────────────────────────────────┘

┌─ Documentation ──────────────────────────┐
│ Quality:           [Excellent/Good/...]  │
│ Links:             [url list]            │
│ Raw Questionnaire: [textarea]            │
└──────────────────────────────────────────┘
```

### Step 4: AI Model Selection

Engineers can choose and compare AI models:

1. Click the model selector in the developer view
2. Choose between:
   - **OpenAI**: GPT-5, GPT-5-mini, GPT-4o, GPT-4-turbo
   - **Gemini**: Gemini-1.5-Pro, Gemini-1.5-Flash
3. View performance statistics per model
4. Compare outputs side-by-side (coming soon)

### Step 5: Analyze Results

Technical results include:

- **Complexity Score**: 0-100 detailed scoring
- **Technical Reasoning**: Detailed analysis
- **Action Checklist**: Step-by-step implementation guide
- **Red Flags**: Identified risks and blockers
- **Historical Comparison**: Similar past integrations
- **Confidence Level**: AI certainty percentage

---

## CLI Mode

Terminal-style interface for power users.

### Accessing CLI Mode

1. Click the **CLI** button in the view toggle
2. Or press **Cmd/Ctrl + Shift + T**

### Available Commands

```bash
# Get help
$ help

# Assess a blockchain
$ assess Berachain

# Clear terminal
$ clear

# View command history
$ history

# Export last assessment
$ export

# Show available AI providers
$ providers

# Compare AI providers (coming soon)
$ compare Berachain

# System status
$ status

# About the tool
$ about
```

### CLI Output Format

```
┌─────────────────────────────────────────────────────────────────────────┐
│ CHAIN ASSESSMENT: Berachain
├─────────────────────────────────────────────────────────────────────────┤
│ Complexity:     MEDIUM (Score: 65/100)
│ Timeline:       6 weeks
│ Cost:           $80,000-$120,000
│ Priority:       P1
│ Market:         STRONG_OPPORTUNITY
├─────────────────────────────────────────────────────────────────────────┤
│ MARKET DATA
│ TVL:            $2.1B
│ Rank:           #15
│ Protocols:      125
├─────────────────────────────────────────────────────────────────────────┤
│ TECHNICAL FACTORS
│   • EVM Compatible (Modified)
│   • Cosmos SDK base with EVM layer
│   • Novel consensus mechanism
├─────────────────────────────────────────────────────────────────────────┤
│ BUSINESS OPPORTUNITY
│   • High TVL indicates strong ecosystem
│   • Growing DeFi activity
│   • Strategic partnership potential
└─────────────────────────────────────────────────────────────────────────┘
```

### Keyboard Shortcuts in CLI

| Shortcut | Action |
|----------|--------|
| ↑ / ↓ | Navigate command history |
| Tab | Auto-complete command |
| Ctrl+L | Clear screen |
| Enter | Execute command |

---

## Model Selection

### Choosing the Right Model

| Model | Best For | Cost | Speed |
|-------|----------|------|-------|
| **GPT-5** | Highest accuracy, complex chains | $$$ | Fast |
| **GPT-5-mini** | Balance of cost and quality | $$ | Fast |
| **GPT-4o** | General use, reliable | $$ | Fast |
| **Gemini-1.5-Pro** | Large context, documentation heavy | $$ | Medium |
| **Gemini-1.5-Flash** | Quick assessments, low cost | $ | Fast |

### Automatic Fallback

If the primary AI provider fails:
1. System automatically tries fallback provider
2. User is notified of fallback
3. Assessment continues without interruption

### Performance Tracking

The system tracks:
- Average latency per provider
- Success rate per provider
- Total API calls
- Cost estimates

View stats via:
- Developer view → Performance panel
- CLI → `status` command
- API → `GET /api/assess`

---

## Keyboard Shortcuts

### Global Shortcuts

| Shortcut | Action |
|----------|--------|
| **Cmd/Ctrl + K** | Open command palette |
| **Cmd/Ctrl + Shift + S** | Switch to Sales view |
| **Cmd/Ctrl + Shift + D** | Switch to Developer view |
| **Cmd/Ctrl + Shift + T** | Switch to CLI view |
| **Escape** | Close modal/palette |

### Command Palette Actions

The command palette (Cmd/Ctrl + K) provides:
- Quick chain search and assessment
- View switching
- Export options
- History navigation

---

## Quick Reference

### Assessment Workflow

```
┌─────────────┐     ┌───────────────┐     ┌────────────────┐
│   INPUT     │ ──▶ │  STAGE 1      │ ──▶ │   RESULTS      │
│ Chain Name  │     │ Rule-based    │     │ Quick Summary  │
│             │     │ (< 1 second)  │     │                │
└─────────────┘     └───────────────┘     └────────────────┘
                            │
                            ▼ (Optional)
                    ┌───────────────┐     ┌────────────────┐
                    │  STAGE 2      │ ──▶ │   DETAILED     │
                    │ AI-powered    │     │   ANALYSIS     │
                    │ (~10 seconds) │     │                │
                    └───────────────┘     └────────────────┘
```

### API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/sales-assess` | POST | Quick rule-based assessment |
| `/api/assess` | POST | Full AI-powered assessment |
| `/api/assess` | GET | Get provider info and stats |
| `/api/feedback` | POST | Submit user feedback |

### Environment Variables

```bash
# AI Provider Selection
AI_PROVIDER=openai          # Primary provider
AI_FALLBACK_PROVIDER=gemini # Fallback provider

# OpenAI/Azure
OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=...
OPENAI_MODEL=gpt-5

# Gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-1.5-pro
```

