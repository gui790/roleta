## Roleta Rápido e Gostoso (Simplified)

This simplified version eliminates the dependency on Netlify Blobs by keeping all game state (used keys, reservations, and spins count) in-memory within a single Netlify function.

**Important**: Because the state is stored in memory, it may reset when Netlify scales your function instances or after periods of inactivity. This solution works best for demonstrations or small-scale promotions. For production use, you should implement persistent storage (e.g., Netlify Blobs, Fauna, Upstash, Firestore, etc.).

### Files
- `index.html`: The front-end website containing the roleta UI. It calls the backend via `/api/roleta` for validation and spins.
- `netlify/functions/roleta.js`: A single serverless function that manages both validation and spinning logic.
- `netlify/functions/_data/chaves.json`: A list of 500 random 7-digit keys. Each key is unique.
- `assets/logo.jpg`: Placeholder logo (replace with your own).
- `netlify.toml`: Configures Netlify to route `/api/roleta` to the corresponding function.

### How to deploy on Netlify (via Git)
1. Push this entire folder (`roleta_simpler`) to your Git repository.
2. In Netlify, create a new site from your repository.
   - **Publish directory**: `.` (root of the repository)
   - **Functions directory**: `netlify/functions`
3. Click Deploy. Netlify will build your site and deploy it.
4. Test endpoints:
   - `https://<your-site>.netlify.app/.netlify/functions/roleta` should return an error for unknown actions.
   - `https://<your-site>.netlify.app/api/roleta` is used by the front-end.

### How to test locally with Netlify CLI
If you have Netlify CLI installed:
```
netlify dev
```
This will run the site locally on `http://localhost:8888` with functions emulated.

### Note on tokens & admin
This simplified version does not include the admin or CSV export functionality. If you need these features, they must be built separately or reintroduced with a different persistence mechanism.
