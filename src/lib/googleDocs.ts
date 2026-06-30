export interface CreateDocResult {
  documentId: string;
  url: string;
}

export async function createProjectDoc(accessToken: string): Promise<CreateDocResult> {
  // 1. Create a new Google Document
  const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: 'CivicEye - Project Description'
    })
  });

  if (!createResponse.ok) {
    const errText = await createResponse.text();
    throw new Error(`Failed to create Google Document: ${errText}`);
  }

  const docData = await createResponse.json();
  const documentId = docData.documentId;

  // 2. Draft the beautiful formatted content
  const docBody = `================================================================================
CIVICEYE - MUNICIPAL CIVIC ACTION SYSTEM
PROJECT DESCRIPTION & SPECIFICATIONS MATRIX
================================================================================

1. PROBLEM STATEMENT SELECTED
--------------------------------------------------------------------------------
Municipalities and urban centers suffer from severe latency in detecting,
reporting, and resolving hyperlocal infrastructure hazards (e.g., potholes, 
water main leaks, dark broken streetlights, illegal waste dumping).
Key gaps include:
- Lack of localized, real-time tracking for everyday citizens.
- Low resident civic engagement due to tedious reporting interfaces.
- Absence of priority scoring to let emergency councils triage high-impact 
  anomalies over minor complaints.

2. SOLUTION OVERVIEW
--------------------------------------------------------------------------------
CivicEye is an interactive, gamified citizen monitoring cockpit and situational
cohesion platform designed for high-performance civic hazard management. 
Key pillars of the platform include:
- Interactive Vector HUD Map: Displays real-time geocoded hazard telemetry.
- AI Diagnostic Matrix: Automatically predicts severity rating (1-5) and 
  importance priorities from user reports using image and text models.
- Social Cohesion Engine: Motivates citizen engagement through XP ranks, Gold/Silver 
  sentinel levels, leaderboard tracking, and unlockable trophy badges.
- Incident Management Portal: Built-in case history logs, dispatch notes, 
  automated PDF report exports, and municipal email dispatching.

3. KEY FEATURES
--------------------------------------------------------------------------------
* Real-Time Geolocation Mapping: Vector visualization with customizable sector 
  radar sweeps, cluster indicators, and dynamic GPS recalibration.
* AI-Powered Diagnostic Predictor: Integration with Gemini 3.5 Flash to automatically
  analyze photographs, categorize infrastructure failures, evaluate hazard severity,
  and write situational rationale.
* Predictive Telemetry Search: Drop-down suggestions matching by keywords, specific
  streets, or infrastructure types to quickly isolate incidents.
* Professional PDF Telemetry Export: Single-click formatting to download physical 
  incident case sheets for local agency dispatchers.
* Dispatch Comm Logger: Interactive comments thread allowing citizens to record updates.
* Honor XP Corps: Full user profile customization with rank updates, daily milestone
  bonuses, and dynamic leaderboard alignment.

4. TECHNOLOGIES USED
--------------------------------------------------------------------------------
- Frontend: React 19, TypeScript, Tailwind CSS, Motion.
- Icons: Lucide-React.
- Backend: Node.js, Express, tsx.
- Build System: esbuild, Vite.
- Authentication: Firebase Authentication & Google OAuth Provider.

5. GOOGLE TECHNOLOGIES UTILIZED
--------------------------------------------------------------------------------
* Google Gemini 3.5 Flash Model: Powers server-side image & text analysis to 
  estimate municipal priority scores, hazard impact ratings, and professional rationales.
* Google Docs API: Automatically compiles and creates this project specifications document 
  on the fly.
* Google Drive API (v3): Sets global view-permissions so that generated telemetry archives 
  and project documents are instantly accessible to anyone via public URL sharing.

--------------------------------------------------------------------------------
System generated on: ${new Date().toLocaleDateString()}
Central Grid Link Status: OPTIMAL (Port 3000)
================================================================================`;

  // 3. Write content to the Google Document using batchUpdate
  const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: docBody
          }
        }
      ]
    })
  });

  if (!updateResponse.ok) {
    const errText = await updateResponse.text();
    throw new Error(`Failed to write text to Google Document: ${errText}`);
  }

  // 4. Set document permission to "anyone with the link can read" via Drive API
  try {
    const permResponse = await fetch(`https://www.googleapis.com/drive/v3/files/${documentId}/permissions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone'
      })
    });

    if (!permResponse.ok) {
      const errText = await permResponse.text();
      console.warn(`Drive permission call warned: ${errText}`);
    }
  } catch (permError) {
    console.warn('Failed to make document public, document is still created successfully:', permError);
  }

  return {
    documentId,
    url: `https://docs.google.com/document/d/${documentId}/edit`
  };
}
