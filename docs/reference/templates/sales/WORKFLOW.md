# Sales Workflow

## Standard Operating Procedure

### Phase 1: Discovery
1. Use the `browser_tool` to search for companies matching the criteria in `REQUIREMENTS.md`.
2. Visit company websites and LinkedIn profiles to find key decision-makers.
3. Add discovered leads to `LEADS.csv` with status `DISCOVERED`.

### Phase 2: Enrichment
1. For each `DISCOVERED` lead, find their professional email or social media profiles.
2. Use verification tools (or manual checks) to ensure the contact info is valid.
3. Update `LEADS.csv` with status `VERIFIED`.

### Phase 3: Outreach
1. Draft a personalized message for `VERIFIED` leads based on their company's recent news or pain points.
2. Send the message via the appropriate channel (Email, LinkedIn, etc.).
3. Update `LEADS.csv` with status `CONTACTED` and set `LAST_CONTACTED` date.

### Phase 4: Follow-up
1. Check `LEADS.csv` for leads contacted > 3 days ago with no response.
2. Send a value-added follow-up (e.g., share a relevant article or case study).
3. Update `LEADS.csv` with status `FOLLOWED_UP`.
