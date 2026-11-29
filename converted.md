# AarogyaAir 2.1 — Final Product Requirements Document

**Product:** AarogyaAir — Your Family's Winter Smog Copilot
**Version:** 2.1 Final
**Document Type:** Product Requirements Document + Technical Implementation Specification
**Target:** Advanced Hackathon Project
**Status:** Implementation Specification

* * *

# 1\. Product Overview

## 1.1 Product Vision

AarogyaAir is an AI-powered environmental intelligence platform designed to help families, commuters, students, schools and local communities make better decisions during periods of poor air quality.

It transforms live air-quality information, forecast data, household preferences and daily routines into practical, understandable and personalized recommendations.

AarogyaAir is not simply an AQI dashboard. Its primary purpose is to answer:

-   What is happening with the air around me?

-   What should I do right now?

-   When is a comparatively cleaner time to go outside?

-   How can I reduce my family's estimated exposure?

-   How can I make safer travel and activity decisions?

-   How can my school or community respond to pollution?

## 1.2 Core Product Promise

"Understand your air. Protect your routine. Make smarter environmental decisions."

## 1.3 Product Goals

1.  Convert air-quality information into actionable recommendations.

2.  Provide household-aware protection guidance.

3.  Help users understand estimated personal exposure.

4.  Compare travel options using available air-quality and route data.

5.  Provide predictive alerts based on forecast conditions.

6.  Allow users to explore environmental scenarios.

7.  Make environmental guidance accessible through voice.

8.  Support school and institutional protection workflows.

9.  Provide a professional, accessible, light-themed user experience.

10.  Establish secure authentication and user data management using Firebase where appropriate.

* * *

# 2\. Existing Functionality — Preserve Without Duplication

The following capabilities belong to the existing AarogyaAir product and must remain functional.

Antigravity must audit the actual repository before making changes. A feature must not be recreated merely because its implementation uses a different filename or component structure.

## 2.1 Air Quality Intelligence

Existing functionality includes:

-   Location-aware current air-quality data.

-   Open-Meteo Air Quality API integration.

-   Current pollutant information.

-   PM2.5 and PM10.

-   Nitrogen dioxide.

-   Ozone.

-   Carbon monoxide.

-   Dust.

-   European AQI and US AQI references.

-   Five-day hourly forecast.

-   Indian CPCB-style AQI category mapping.

-   Data source and update time.

-   AQI status visualization.

Important: Open-Meteo does not directly provide Indian CPCB AQI as a native value. The existing AQI mapping service must calculate CPCB-style sub-indices using supported pollutant data and applicable breakpoints. US and European AQI should remain separately identified.

## 2.2 Household Profile

Existing functionality:

-   Household members.

-   Children and older adults.

-   Relevant sensitivity categories.

-   Asthma and COPD.

-   Heart conditions.

-   Pregnancy-related sensitivity.

-   Allergies.

-   Outdoor exposure.

-   Household resources.

-   Daily schedule.

-   Preferred language.

Do not create a second household profile system.

## 2.3 Daily Protection Plan

Existing functionality:

-   Personalized protection recommendations.

-   Time-based protection timeline.

-   Cleaner outdoor window identification.

-   Household-aware recommendations.

-   Deterministic risk engine.

-   GenAI personalization.

-   Rule-based fallback.

-   Explainable recommendations.

-   Confidence indicators.

## 2.4 Indoor Air Coach

Existing functionality:

-   Clean-air room selection.

-   Purifier recommendations.

-   CADR sizing using applicable EPA guidance.

-   Indoor pollution source checklist.

-   Window ventilation timing.

-   Indoor air-quality improvement guidance.

-   Avoidance of ozone-generating air cleaners.

## 2.5 Low Emission

Existing functionality:

-   Combine errands.

-   Public transport alternatives.

-   Walking and cycling where conditions permit.

-   Carpooling.

-   EV alternatives where feasible.

-   Avoid unnecessary idling.

-   Avoid open waste burning.

-   Estimated CO2e and fuel savings.

-   Assumptions behind calculations.

-   AQI-aware travel recommendations.

Walking or cycling must not be recommended merely because it has lower emissions. The existing air-quality safety check must remain in place.

## 2.6 Community

Existing functionality:

-   Community advisory generation.

-   Privacy-safe advisory content.

-   WhatsApp/SMS-ready messages.

-   Local issue escalation guidance.

## 2.7 Existing Technical and Safety Foundation

Preserve:

-   React and TypeScript frontend.

-   Vite where already used.

-   Tailwind CSS where already used.

-   Existing backend architecture.

-   Existing Open-Meteo integration.

-   Zod validation.

-   Deterministic risk engine.

-   AI output validation.

-   Rule-based fallback.

-   API caching.

-   Rate limiting.

-   Hindi and English localization.

-   Existing accessibility features.

-   Existing testing and documentation.

* * *

# 3\. Target Users

## 3.1 Families and Caregivers

Parents and caregivers who need practical protection guidance for their household.

## 3.2 Students and Commuters

People who travel to school, college or work and need to understand pollution-aware activity timing.

## 3.3 Outdoor Workers

Delivery workers, traffic personnel and other people with extended outdoor exposure.

## 3.4 Schools

School administrators, teachers and coordinators responsible for student safety decisions.

## 3.5 Community Administrators

Housing societies, local volunteers and community organizers who need reliable environmental communication.

* * *

# 4\. New Module 1 — Personal Exposure Intelligence

**Priority:** P0
**Module Name:** My Exposure

## 4.1 Objective

Create an estimated personal environmental exposure indicator using available pollution data and user activity information.

This module must help users understand how their routine changes their estimated exposure.

It must not claim to measure the exact amount of pollution inhaled by an individual.

## 4.2 Required Features

### A. Daily Exposure Overview

Display:

-   Estimated daily exposure indicator.

-   Time spent outdoors.

-   Time spent indoors.

-   Outdoor activity duration.

-   Exposure periods.

-   Available protection actions.

-   Data completeness.

-   Confidence level.

### B. Activity Logging

Allow users to record:

-   Walking.

-   Cycling.

-   Commuting.

-   Outdoor exercise.

-   School travel.

-   Outdoor work.

-   Indoor activities.

Each activity may include:

-   Start time.

-   End time or duration.

-   Activity category.

-   Location or location area.

-   Indoor/outdoor status.

-   Optional notes.

### C. Exposure Timeline

Display a timeline showing:

-   Time periods.

-   Available AQI conditions.

-   User activities.

-   Estimated exposure contribution.

-   Protection actions.

### D. Weekly Insights

Provide:

-   Daily estimated exposure trends.

-   Most exposed time periods.

-   Outdoor activity distribution.

-   Changes compared with previous periods.

-   Practical routine improvement suggestions.

### E. Personalized Suggestions

Examples:

-   Consider shifting an outdoor activity to a comparatively cleaner forecast window.

-   Combine multiple short trips where practical.

-   Review the timing of regular outdoor exercise.

-   Use the existing Indoor Air Coach to improve indoor conditions.

## 4.3 Calculation Requirements

Use validated air-quality information and available activity duration.

A simplified estimation model may use:

`Exposure Index = Σ (Pollution Indicator × Exposure Duration × Activity Weight)`

The final implementation must document:

-   Pollutant inputs.

-   Unit normalization.

-   Activity weights.

-   Missing-data behavior.

-   Calculation assumptions.

-   Confidence calculation.

-   Limitations.

Do not label this index as actual inhaled dose or a clinical health measurement.

Missing data must be treated as unknown, not zero.

## 4.4 Acceptance Criteria

-   User can log activities.

-   User can view a daily timeline.

-   User can view weekly trends.

-   Estimates show assumptions and confidence.

-   User can edit or delete activity records.

-   Private records are restricted to their owner.

-   No medical diagnosis or unsupported health claims.

* * *

# 5\. New Module 2 — Pollution-Aware Smart Route Planner

**Priority:** P0
**Module Name:** Smart Routes

## 5.1 Objective

Help users compare available travel routes using route distance, estimated travel duration and available air-quality information.

The module must not claim road-level pollution precision when only regional or nearby monitoring data is available.

## 5.2 User Flow

1.  User selects starting point.

2.  User selects destination.

3.  User chooses travel mode.

4.  Backend retrieves available route alternatives.

5.  Air-quality data is matched to available route geography.

6.  The system calculates comparable estimated route exposure indicators.

7.  User sees route alternatives and their limitations.

## 5.3 Required Features

-   Starting point.

-   Destination.

-   Walking route.

-   Cycling route.

-   Driving route.

-   Public transport alternative where supported.

-   Route distance.

-   Estimated travel duration.

-   Available AQI context.

-   Estimated route exposure indicator.

-   Data freshness.

-   Confidence level.

-   Route comparison.

## 5.4 Route Comparison

Compare routes using:

-   Distance.

-   Duration.

-   Available pollution data.

-   Estimated exposure indicator.

-   Data coverage.

-   Travel mode.

Example:

| Route | Duration | Estimated exposure |
| --- | --- | --- |
| Route A | 25 min | Lower estimate |
| Route B | 18 min | Higher estimate |

The actual values must come from real provider data or clearly labelled demo data.

## 5.5 Technical Requirements

Use a routing provider through a provider adapter.

Do not hardcode a specific routing provider into the core calculation engine.

The architecture should support:

-   Route provider.

-   Route geometry.

-   Route distance.

-   Duration.

-   Route segment data.

-   Pollution-data matching.

-   Exposure estimation.

If route-level pollution information is unavailable, show regional estimates and clearly identify the limitation.

Do not interpolate false street-level pollution values.

## 5.6 Acceptance Criteria

-   User can enter a route.

-   Available alternatives are displayed.

-   Each alternative shows distance and duration.

-   Pollution coverage and freshness are visible.

-   Comparison uses consistent assumptions.

-   Route results handle missing pollution information.

-   Mobile map and list views work.

* * *

# 6\. New Module 3 — Predictive Alert Intelligence

**Priority:** P0
**Module Name:** Air Alerts

## 6.1 Objective

Provide proactive alerts using forecast trends and user-configured preferences.

The alert system must help users prepare rather than simply notify them after air quality has deteriorated.

## 6.2 Required Features

### A. Forecast-Based Alerts

Support:

-   Deteriorating air-quality trend.

-   Expected poor-air period.

-   Comparatively cleaner outdoor window.

-   Significant forecast change.

-   Household-specific precaution reminders.

### B. Configurable Preferences

Users can configure:

-   Alert thresholds.

-   Morning notifications.

-   Evening summaries.

-   Forecast alerts.

-   Quiet hours.

-   Preferred language.

-   Notification channels.

### C. Alert Centre

Display:

-   Alert title.

-   Alert type.

-   Severity.

-   Related time window.

-   Data source.

-   Publication time.

-   Recommended action.

-   Read/unread state.

### D. Alert Deduplication

Avoid sending repeated alerts for the same event.

Use event identifiers and cooldown windows.

### E. Notifications

Implement in-app notifications first.

Browser push notifications may use Firebase Cloud Messaging if configured.

WhatsApp integration must use an authorized provider and appropriate consent.

## 6.3 Technical Requirements

-   Scheduled evaluation.

-   Forecast comparison.

-   Threshold evaluation.

-   Notification preference storage.

-   Deduplication.

-   Delivery status.

-   Retry handling.

-   Quiet-hour handling.

All alert decisions must be traceable to actual forecast data and rules.

## 6.4 Acceptance Criteria

-   User can configure alert preferences.

-   Forecast conditions can trigger alerts.

-   Duplicate alerts are suppressed.

-   Quiet hours are respected.

-   User can read and dismiss notifications.

-   Failed notification delivery is handled safely.

* * *

# 7\. New Module 4 — What-If Environmental Simulator

**Priority:** P0
**Module Name:** What-If Lab

## 7.1 Objective

Let users explore how changing daily routines could influence estimated environmental exposure, travel emissions and indoor air practices.

## 7.2 Required Scenarios

### Scenario A — Outdoor Activity Timing

Compare:

-   Current activity timing.

-   Alternative forecast time window.

-   Activity duration.

Display the estimated difference using available pollution data.

### Scenario B — Transport Changes

Compare:

-   Individual car.

-   Carpool.

-   Public transport.

-   EV.

-   Walking or cycling where appropriate.

Display:

-   Estimated travel emissions.

-   Distance.

-   Assumptions.

-   Air-quality safety context.

### Scenario C — Indoor Air Decisions

Explore:

-   Window ventilation timing.

-   Purifier operation assumptions.

-   Clean-air room usage.

-   Indoor pollution source reduction.

Only calculate numerical indoor-air changes if the model has sufficient validated inputs.

### Scenario D — Daily Routine Comparison

Allow users to compare a baseline routine with an alternative routine.

## 7.3 Interface Requirements

-   Interactive sliders.

-   Scenario selector.

-   Baseline versus alternative comparison.

-   Charts.

-   Explanation cards.

-   Reset controls.

-   Save scenario.

-   Shareable summary where privacy permits.

## 7.4 Technical Requirements

Calculations should be deterministic and server-validated where appropriate.

The AI may explain scenario results but must not invent numerical benefits.

Clearly separate:

-   Calculated results.

-   Estimated results.

-   Assumptions.

-   Unavailable measurements.

## 7.5 Acceptance Criteria

-   User can configure a scenario.

-   User can compare two routines.

-   Results update correctly.

-   Calculations are reproducible.

-   Assumptions are visible.

-   Unsupported health benefits are never claimed.

* * *

# 8\. New Module 5 — Voice AI Copilot

**Priority:** P1
**Module Name:** AarogyaAir Voice Assistant

## 8.1 Objective

Provide a conversational voice interface for users who prefer speaking instead of navigating dashboards.

## 8.2 Supported Languages

-   English.

-   Hindi.

Use the existing localization preferences.

## 8.3 Required Capabilities

Users can ask:

-   What is today's air quality?

-   What should I do now?

-   When is the next comparatively cleaner window?

-   Is outdoor exercise advisable right now?

-   Explain my protection plan.

-   Summarize my exposure timeline.

-   Compare two travel options.

## 8.4 Voice Interaction

-   Microphone permission.

-   Voice input.

-   Speech-to-text.

-   Context-aware response.

-   Text response.

-   Text-to-speech.

-   Voice language selection.

-   Stop speaking.

-   Retry.

-   Typed input fallback.

## 8.5 AI Safety

The assistant must use validated application data.

It must not:

-   Invent live AQI values.

-   Invent medical advice.

-   Recommend changing prescribed medication.

-   Claim to diagnose a condition.

-   Present estimates as measured facts.

Use the existing deterministic risk engine and AI safety layer.

Voice AI must not become a second independent risk engine.

## 8.6 Acceptance Criteria

-   User can ask a question by voice.

-   User can receive a text response.

-   Optional speech response works.

-   Hindi and English are supported.

-   Permission denial has a typed fallback.

-   Responses use validated current application context.

* * *

# 9\. New Module 6 — Smart School & Institutional Protection

**Priority:** P1
**Module Name:** School Safety Mode

## 9.1 Objective

Provide a dedicated institutional workflow for schools and educational organizations.

## 9.2 Roles

-   Institution owner.

-   Administrator.

-   Teacher/coordinator.

-   Authorized member.

Role assignment must be controlled by trusted backend logic.

## 9.3 Required Features

### A. Institution Profile

-   Institution name.

-   General location.

-   Institution type.

-   Operating hours.

-   Authorized administrators.

### B. School Air Quality Overview

-   Institution location AQI.

-   Pollutant information.

-   Forecast.

-   Data freshness.

-   Alert status.

### C. Activity Guidance

-   Outdoor sports scheduling.

-   Assembly planning.

-   Outdoor event timing.

-   Indoor activity alternatives.

-   Ventilation guidance.

Guidance must follow existing safety logic and official recommendations where available.

### D. Parent Advisory

Generate clear notices for parents.

Include:

-   Current conditions.

-   Forecast period.

-   Suggested precaution.

-   Source and update time.

-   Institutional contact information where configured.

### E. Institutional Dashboard

-   Current alert status.

-   Forecast overview.

-   Advisory history.

-   Activity planning.

-   Authorized users.

## 9.4 Privacy

Do not collect unnecessary student medical information.

Do not expose individual household profiles to institutions.

Do not allow one institution to access another institution's records.

## 9.5 Acceptance Criteria

-   Institution can be created.

-   Authorized administrators can manage membership.

-   Role permissions are enforced.

-   Institutional advisories can be generated.

-   Institution data is isolated.

-   No unauthorized student or household information is exposed.

* * *

# 10\. Firebase Integration

**Priority:** P0 — Mandatory

## 10.1 Firebase Project Configuration

Use the existing Firebase project:

-   Project ID: `aarogyaair-8e41a`

-   Auth domain: `aarogyaair-8e41a.firebaseapp.com`

-   Storage bucket: `aarogyaair-8e41a.firebasestorage.app`

-   Messaging sender ID: `855851436874`

-   Web App ID: `1:855851436874:web:8287948806cdd0cd0f4fb3`

The Firebase API key supplied separately by the project owner must be configured through environment variables.

Do not hardcode the key in the application source.

Do not place Firebase Admin service-account credentials in frontend environment variables.

## 10.2 Repository Audit Before Integration

Before changing the persistence layer:

1.  Inspect existing authentication.

2.  Inspect existing database.

3.  Inspect current user identity handling.

4.  Inspect file storage.

5.  Inspect notification architecture.

6.  Check whether Firebase is already initialized.

Do not replace an existing working database without an explicit migration strategy.

Firebase Authentication can be integrated with an existing backend database. Firestore should be introduced only where appropriate.

## 10.3 Firebase SDK Initialization

Use Firebase's modular SDK.

Create a singleton-safe initialization module, for example:

`src/lib/firebase.ts`

Use environment variables:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=aarogyaair-8e41a.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=aarogyaair-8e41a
VITE_FIREBASE_STORAGE_BUCKET=aarogyaair-8e41a.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=855851436874
VITE_FIREBASE_APP_ID=1:855851436874:web:8287948806cdd0cd0f4fb3
```

Use the correct environment variable convention if the repository does not use Vite.

Create `.env.example` with placeholders only.

## 10.4 Firebase Authentication

Implement:

-   Email/password registration.

-   Email/password login.

-   Logout.

-   Password reset.

-   Persistent authentication state.

-   Protected application routes.

-   User profile initialization.

-   Account deletion flow with appropriate re-authentication.

Google sign-in is optional and should only appear when enabled in Firebase Console.

The public landing page must remain accessible without authentication.

## 10.5 Firestore Data Architecture

Use Firestore if appropriate for the current architecture.

Suggested collections:

```
users/{uid}
users/{uid}/activities/{activityId}
users/{uid}/exposureEstimates/{estimateId}
users/{uid}/scenarios/{scenarioId}
users/{uid}/alertPreferences/{preferenceId}
users/{uid}/notifications/{notificationId}
users/{uid}/conversations/{conversationId}

institutions/{institutionId}
institutions/{institutionId}/members/{uid}
institutions/{institutionId}/activities/{activityId}
institutions/{institutionId}/advisories/{advisoryId}
```

Requirements:

-   Explicit ownership.

-   Server timestamps.

-   User-level isolation.

-   Institution-level isolation.

-   Role validation.

-   Data validation.

-   Retention and deletion policy.

-   No unnecessary sensitive health information.

-   No duplicate per-user copies of shared AQI cache data.

If the existing database is PostgreSQL, SQLite or another suitable system, it may remain the source of truth. Document the Firebase Authentication identity mapping.

Do not create unsafe dual writes.

## 10.6 Firebase Storage

Use only for genuine upload requirements.

Requirements:

-   Authenticated upload.

-   File-size limits.

-   File-type validation.

-   Non-guessable paths.

-   Ownership validation.

-   Restricted read access.

-   Deletion policy.

Do not upload medical prescriptions or sensitive medical records as part of this project scope.

## 10.7 Firebase Cloud Messaging

Implement browser push notifications only after the in-app notification system is working.

Requirements:

-   Explicit notification permission.

-   Service worker.

-   Token registration.

-   Token refresh.

-   Unsubscribe.

-   Trusted server-side dispatch.

-   Quiet hours.

-   Deduplication.

Never send privileged notification requests from the browser.

## 10.8 Firebase Security Rules

Mandatory security requirements:

-   Deny access by default.

-   Users can only access their own private records.

-   Institution membership must be verified.

-   Ordinary members cannot assign themselves administrator roles.

-   Privileged fields cannot be controlled by untrusted clients.

-   Storage access follows ownership and role rules.

-   Test allowed and denied access cases.

-   Enable App Check where practical.

UI visibility is not authorization.

## 10.9 Firebase Acceptance Criteria

-   Firebase initializes once.

-   Authentication works.

-   Session survives refresh.

-   Protected routes work.

-   Logout works.

-   Password reset works.

-   User records are isolated.

-   Institution permissions are enforced.

-   Rules are tested.

-   No private credentials are exposed.

-   Existing backend functionality remains operational.

* * *

# 11\. Complete UI/UX Redesign

**Priority:** P0 — Mandatory

## 11.1 Current UI Reference

The uploaded screenshot represents the existing AarogyaAir dashboard.

It shows:

-   Dark navy background.

-   Dark sidebar.

-   Teal active navigation.

-   Yellow AQI indicator.

-   Air-quality summary.

-   PM2.5 card.

-   Cleaner-window information.

-   Daily Protection Plan.

-   Protection timeline.

-   Current location.

-   Hindi/English control.

This screenshot is for understanding existing information architecture and features only.

**The old dark navy/black visual theme must be replaced.**

Do not reproduce the same interface with only minor colour changes.

## 11.2 New Design Direction

Create a fresh, light, premium environmental-wellness interface.

Personality:

-   Calm.

-   Trustworthy.

-   Modern.

-   Friendly.

-   Professional.

-   Clean.

-   Family-oriented.

-   Data-focused.

Avoid:

-   Neon colours.

-   Excessive gradients.

-   Cyberpunk styling.

-   Heavy glassmorphism.

-   Generic purple AI gradients.

-   Overcrowded dashboards.

-   Excessive animation.

## 11.3 New Colour Palette

| Token | Colour | Usage |
| --- | --- | --- |
| Main background | `#F7FAF8` | Page canvas |
| Surface | `#FFFFFF` | Cards |
| Soft mint | `#EAF4EF` | Highlight surfaces |
| Soft sky | `#EAF3F8` | Secondary panels |
| Forest teal | `#176B63` | Primary actions |
| Deep evergreen | `#124E49` | Headings |
| Sage | `#A8C7B5` | Supporting accents |
| Fresh mint | `#D4E9DE` | Soft highlights |
| Warm coral | `#E58A62` | Secondary emphasis |
| Soft amber | `#E8B95D` | Caution |
| Main text | `#24343A` | Primary typography |
| Secondary text | `#63757A` | Supporting typography |
| Border | `#DCE7E2` | Borders |
| Success | `#287A58` | Success states |
| Error | `#B94A48` | Error states |

Use these colours as the initial design tokens. Contrast-safe adjustments are allowed.

AQI category colours must continue to follow the existing verified AQI mapping. Never communicate severity using colour alone.

## 11.4 Typography

Use a clean modern font such as:

-   Inter.

-   Manrope.

Maintain clear hierarchy between:

-   Page headings.

-   Section headings.

-   AQI numbers.

-   Actions.

-   Explanations.

-   Metadata.

## 11.5 Existing Screens to Redesign

Completely redesign:

1.  Daily Plan.

2.  Household.

3.  Indoor Coach.

4.  Low Emission.

5.  Community.

6.  Settings.

7.  Login.

8.  Signup.

9.  Modals.

10.  Notifications.

11.  Loading screens.

12.  Empty and error states.

Preserve all existing workflows and data.

## 11.6 Dashboard Layout

Recommended structure:

-   Clean light header.

-   Compact sidebar on desktop.

-   Mobile drawer or bottom navigation.

-   Prominent AQI summary.

-   Pollutant information cards.

-   Daily Protection Plan.

-   Timeline-based recommendations.

-   Data source and freshness indicators.

-   Clearly visible household context.

Use generous whitespace and consistent spacing.

## 11.7 Reusable Components

Create or extend reusable components:

-   Button.

-   Card.

-   Badge.

-   Input.

-   Select.

-   Slider.

-   Toggle.

-   Modal.

-   Tooltip.

-   Tabs.

-   Accordion.

-   Loading skeleton.

-   Empty state.

-   Error state.

-   Toast.

-   AirSafetyDial.

-   RiskTimeline.

-   RecommendationCard.

-   ImpactExplanation.

-   HouseholdMemberCard.

-   CleanRoomGuide.

## 11.8 Responsive Requirements

Desktop:

-   Compact sidebar.

-   Balanced content width.

-   Multi-column cards.

Tablet:

-   Collapsible navigation.

-   Flexible card layout.

Mobile:

-   Single-column content.

-   Compact header.

-   Accessible navigation.

-   Touch-friendly controls.

-   No horizontal overflow.

## 11.9 Accessibility

Target WCAG 2.2 AA.

Requirements:

-   Keyboard navigation.

-   Visible focus rings.

-   Semantic HTML.

-   Appropriate ARIA labels.

-   Screen-reader-friendly charts.

-   Colour-independent status indicators.

-   Reduced-motion support.

-   Accessible forms.

-   Readable contrast.

* * *

# 12\. Public Landing Page / Home Page

**Priority:** P0 — Mandatory

## 12.1 Objective

Build a professional public-facing homepage that introduces AarogyaAir before the visitor enters the application.

The landing page must be separate from the authenticated dashboard.

## 12.2 Routing

Recommended:

```
/              Public landing page
/app           Authenticated dashboard
/login         Login
/signup        Registration
```

Adapt routes to the existing router if necessary.

Do not break existing user sessions or deep links.

## 12.3 Landing Page Sections

### Section 1 — Navigation Header

Include:

-   AarogyaAir logo.

-   Home.

-   Product.

-   How It Works.

-   Features.

-   For Schools.

-   About.

-   Language selector.

-   Sign In.

-   Get Started CTA.

Mobile navigation must be accessible.

### Section 2 — Hero

Suggested headline:

**Breathe Smarter. Live Better.**

Supporting text:

"Understand your local air quality and make smarter daily decisions with personalized environmental insights."

Primary CTA:

"Explore AarogyaAir"

Secondary CTA:

"See How It Works"

Visual:

-   Light-themed product preview.

-   Air-quality visualization.

-   Forecast timeline.

-   Protection recommendation preview.

Do not display sample values as live data.

### Section 3 — Trust Strip

Display configured data providers and sources only.

Examples:

-   Open-Meteo.

-   CPCB reference information.

-   Verified official advisory sources where integrated.

Do not imply government endorsement.

### Section 4 — How It Works

Four steps:

1.  Choose your location.

2.  Understand air quality.

3.  Receive personalized guidance.

4.  Make informed daily decisions.

### Section 5 — Features

Showcase:

-   Live Air Quality.

-   Family Protection Plan.

-   Indoor Air Coach.

-   Personal Exposure Intelligence.

-   Smart Routes.

-   Predictive Alerts.

-   What-If Lab.

-   Voice AI.

-   School Safety Mode.

Only show implemented functionality as available.

Unfinished features must be labelled "Coming Soon" or hidden.

### Section 6 — Product Preview

Display real screenshots of the redesigned application wherever possible.

If static sample UI is used, label it as a preview.

### Section 7 — Audience Sections

Create dedicated use-case cards for:

-   Families.

-   Students and commuters.

-   Schools.

-   Communities.

### Section 8 — Trust and Transparency

Explain:

-   Data sources.

-   Forecast limitations.

-   Data freshness.

-   Estimated exposure limitations.

-   Non-medical nature of recommendations.

-   Location permission behavior.

### Section 9 — FAQ

Questions:

-   What is AarogyaAir?

-   Where does air-quality data come from?

-   Are forecasts guaranteed?

-   Does AarogyaAir provide medical advice?

-   Can I use it for my family?

-   What happens if I deny location permission?

### Section 10 — Final CTA

Encourage users to enter the application.

### Section 11 — Footer

Include:

-   Product links.

-   About.

-   Contact only if implemented.

-   Privacy policy.

-   Terms.

-   Data source attribution.

-   Medical disclaimer.

Do not create dead links.

## 12.4 Landing Page Design

-   Use the new light colour palette.

-   Premium and modern design.

-   Strong typography.

-   Generous whitespace.

-   Subtle environmental visual motifs.

-   Real product previews.

-   Responsive layout.

-   Fast page loading.

-   Accessible interactions.

-   SEO metadata.

-   Social preview metadata.

## 12.5 Landing Page Acceptance Criteria

-   Homepage opens without authentication.

-   Sign-in navigation works.

-   Get Started works.

-   Authenticated dashboard remains accessible.

-   No broken links.

-   Sample data is labelled.

-   Planned features are not falsely presented as working.

-   Mobile layout works.

-   Metadata is configured.

* * *

# 13\. AI Architecture and Safety

## 13.1 Hybrid Intelligence Architecture

AarogyaAir must use deterministic logic and GenAI together.

The deterministic backend calculates:

-   AQI context.

-   Pollutant context.

-   Forecast trends.

-   Household risk context.

-   Baseline recommendations.

-   Exposure estimates.

-   Route comparison estimates.

-   Scenario calculations.

GenAI may:

-   Personalize explanation text.

-   Improve sequencing.

-   Summarize trends.

-   Translate responses.

-   Explain results conversationally.

GenAI must not invent pollution measurements or health facts.

## 13.2 Existing Risk Engine

Reuse the existing risk engine.

The AI must receive validated `RiskContext`.

Do not create a parallel risk engine for new modules.

## 13.3 Validation

Use Zod or the existing validation system.

Validate:

-   Inputs.

-   External provider responses.

-   AI responses.

-   User activity records.

-   Route results.

-   Scenario outputs.

-   Institutional data.

Invalid AI output must fall back to deterministic recommendations.

## 13.4 Privacy

Do not send unnecessary:

-   Names.

-   Phone numbers.

-   Exact home addresses.

-   Raw health details.

-   Sensitive institutional information.

Use non-identifying categories wherever possible.

## 13.5 Medical Safety

AarogyaAir must not:

-   Diagnose illnesses.

-   Prescribe medication.

-   Recommend changing prescribed treatment.

-   Replace professional medical guidance.

-   Claim exposure estimates are clinical measurements.

Maintain a visible disclaimer.

* * *

# 14\. Technical Architecture

## 14.1 Existing Stack

Preserve the actual repository stack.

Expected baseline from the original blueprint:

-   React.

-   TypeScript.

-   Vite.

-   Tailwind CSS.

-   Node.js/Express or existing Next.js API routes.

-   Open-Meteo Air Quality API.

-   Server-side GenAI.

-   Zod.

-   Existing database or appropriate persistence adapter.

-   Firebase services where applicable.

Do not migrate frameworks without a clear technical reason.

## 14.2 Architecture Layers

### Frontend

-   Public landing page.

-   Authentication screens.

-   Application dashboard.

-   Feature modules.

-   Shared UI components.

-   Localization.

-   State management.

### Backend

-   API routes.

-   Air-quality services.

-   Risk engine.

-   GenAI layer.

-   Exposure estimation.

-   Route comparison.

-   Predictive alerts.

-   Scenario calculator.

-   Institution services.

-   Notification services.

### Persistence

-   Existing database.

-   Firebase Authentication.

-   Firestore only where appropriate.

-   Firebase Storage where required.

-   Shared air-quality cache.

## 14.3 Suggested API Contracts

Preserve existing routes and adapt naming to the current project.

Existing core APIs:

```
GET  /api/air-quality
POST /api/profile
GET  /api/profile/:id
POST /api/plan
POST /api/indoor-advice
POST /api/emission-alternatives
POST /api/community-advisory
GET  /api/health
```

New module APIs:

```
POST /api/exposure/activity
GET  /api/exposure/summary
GET  /api/exposure/history

POST /api/routes/compare

GET  /api/alerts
POST /api/alerts/preferences
PATCH /api/alerts/:id/read

POST /api/scenarios/simulate
GET  /api/scenarios
POST /api/scenarios

POST /api/voice/query

POST /api/institutions
GET  /api/institutions/:id
POST /api/institutions/:id/members
POST /api/institutions/:id/advisories
```

All endpoints require validation, authorization where appropriate, safe errors and rate limiting.

* * *

# 15\. Security and Privacy

Mandatory:

-   Secure authentication.

-   Protected routes.

-   Server-side authorization.

-   Input validation.

-   Output validation.

-   Rate limiting.

-   Secure HTTP headers.

-   CORS restrictions.

-   No exposed secrets.

-   No sensitive data in logs.

-   User data isolation.

-   Institution data isolation.

-   Safe file upload rules.

-   Secure notification dispatch.

-   Account deletion and data retention policy.

Never rely only on frontend route protection.

* * *

# 16\. Testing Requirements

## 16.1 Unit Tests

Test:

-   AQI mapping.

-   Risk engine.

-   Exposure estimation.

-   Route comparison.

-   Alert thresholds.

-   Scenario calculations.

-   Firebase initialization.

-   Validation.

-   Authorization helpers.

## 16.2 Integration Tests

Test:

-   Existing air-quality API.

-   Existing Daily Plan.

-   Firebase authentication.

-   User data persistence.

-   Exposure APIs.

-   Route APIs.

-   Alert APIs.

-   Scenario APIs.

-   Institutional access.

-   AI fallback.

## 16.3 End-to-End Tests

Test:

1.  Public homepage.

2.  Signup.

3.  Login.

4.  Dashboard.

5.  Household profile.

6.  Daily Protection Plan.

7.  Indoor Coach.

8.  Low Emission.

9.  Community.

10.  Exposure module.

11.  Route planner.

12.  Alerts.

13.  What-If Lab.

14.  Voice AI.

15.  School Mode.

16.  Logout.

## 16.4 Regression Testing

Every existing feature must be tested after major UI or backend changes.

Do not remove tests to make the build pass.

* * *

# 17\. Non-Functional Requirements

## Performance

-   Cache external air-quality data.

-   Avoid unnecessary API calls.

-   Optimize images.

-   Lazy-load below-the-fold landing page media.

-   Avoid oversized dependencies.

-   Keep interactions responsive.

## Reliability

-   Graceful API failure handling.

-   Timeouts.

-   Retry where appropriate.

-   Offline or stale-data states.

-   No fabricated zero values for missing data.

## Accessibility

-   WCAG 2.2 AA target.

-   Keyboard access.

-   Screen reader support.

-   Reduced motion.

-   Responsive design.

## Maintainability

-   Strict TypeScript where supported.

-   Reusable components.

-   Clear service boundaries.

-   Documented calculations.

-   Automated tests.

-   No unnecessary abstraction.

* * *

# 18\. Implementation Roadmap

The project must be implemented sequentially.

## Phase 0 — Repository Audit

-   Inspect complete repository.

-   Identify existing working features.

-   Identify reusable services.

-   Audit authentication and database.

-   Identify gaps.

-   Produce implementation plan.

Deliverables:

`docs/aarogyaair-2.1-audit.md`

`docs/aarogyaair-2.1-execution-plan.md`

## Phase 1 — New Design System

-   Create light-theme tokens.

-   Create reusable UI components.

-   Redesign all existing screens.

-   Preserve all workflows.

-   Test responsive behavior.

## Phase 2 — Landing Page

-   Public homepage.

-   Separate application route.

-   Navigation.

-   Hero.

-   Feature showcase.

-   Product preview.

-   FAQ.

-   Footer.

-   SEO.

## Phase 3 — Firebase

-   Audit existing authentication.

-   Initialize Firebase.

-   Implement authentication.

-   Integrate identity with existing backend.

-   Configure Firestore if appropriate.

-   Configure security rules.

-   Add Storage only where required.

-   Add FCM after in-app notifications work.

## Phase 4 — Personal Exposure Intelligence

-   Activity records.

-   Exposure calculation.

-   Timeline.

-   Weekly trends.

-   Privacy.

## Phase 5 — Smart Route Planner

-   Routing provider adapter.

-   Route comparison.

-   Pollution-data matching.

-   Exposure estimate.

-   Map/list interface.

## Phase 6 — Predictive Alerts

-   Forecast trend evaluation.

-   Preferences.

-   In-app notifications.

-   Deduplication.

-   Push notifications if configured.

## Phase 7 — What-If Simulator

-   Scenario inputs.

-   Calculation engine.

-   Baseline comparison.

-   Charts.

-   Explanations.

## Phase 8 — Voice AI

-   Voice input.

-   Text-to-speech.

-   Hindi/English.

-   Validated application context.

## Phase 9 — School Mode

-   Institution profiles.

-   Roles.

-   Dashboard.

-   Advisory generation.

-   Permissions.

## Phase 10 — Final Hardening

-   Security tests.

-   Accessibility tests.

-   Regression tests.

-   Performance optimization.

-   Documentation.

-   Hackathon demo preparation.

* * *

# 19\. Hackathon Presentation Requirements

The application must demonstrate more than a collection of screens.

Recommended live demo flow:

1.  Open the public AarogyaAir landing page.

2.  Register or sign in.

3.  Select a location.

4.  Show live air-quality information.

5.  Display the existing personalized Daily Protection Plan.

6.  Log an outdoor activity.

7.  Show the Personal Exposure Intelligence timeline.

8.  Compare two travel routes.

9.  Trigger or preview a forecast-based alert.

10.  Demonstrate the What-If Simulator.

11.  Ask the Voice AI Copilot a question.

12.  Show the School Protection dashboard.

13.  Explain how deterministic calculations and GenAI work together.

Demo data must be clearly identified. Do not fake live integrations.

The presentation should emphasize:

-   Real-world problem.

-   India-focused AQI context.

-   Hybrid AI architecture.

-   Explainable recommendations.

-   User privacy.

-   Practical family and community impact.

-   Working end-to-end flows.

* * *

# 20\. Success Criteria

AarogyaAir 2.1 is considered complete when:

1.  All existing functionality remains operational.

2.  All six new modules have working end-to-end flows.

3.  Firebase authentication works.

4.  User data is properly isolated.

5.  Public landing page works independently of login.

6.  All existing screens use the new light theme.

7.  Responsive design works.

8.  Calculations are documented and reproducible.

9.  AI output is validated.

10.  Missing data is not fabricated.

11.  Security and regression tests pass.

12.  Documentation reflects the actual implementation.

* * *

# 21\. Out of Scope

Unless separately approved:

-   Medical diagnosis.

-   Medical prescriptions.

-   Automated medical treatment.

-   Exact personal inhaled-dose measurement.

-   Unsupported street-level pollution prediction.

-   Guaranteed health improvement claims.

-   Unverified government endorsements.

-   Unmoderated public pollution accusations.

-   Automatic sharing of personal health information.

-   Unnecessary replacement of the existing database.

-   Unnecessary complete rewrite of the project.

* * *

# 22\. Final Product Definition

AarogyaAir 2.1 is a complete environmental intelligence platform combining:

-   Existing air-quality intelligence.

-   Household-aware protection planning.

-   Indoor air guidance.

-   Low-emission choices.

-   Community advisories.

-   Personal exposure estimates.

-   Pollution-aware route comparison.

-   Predictive alerts.

-   Environmental scenario simulation.

-   Voice AI.

-   School and institutional protection.

-   Firebase-backed authentication and appropriate persistence.

-   A professional public landing page.

-   A completely redesigned light user interface.

**The final objective is not just to make AarogyaAir look better. It is to make the existing product more useful, intelligent, trustworthy, secure and technically impressive while preserving the functionality that already works.**

End of PRD.