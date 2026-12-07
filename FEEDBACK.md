# Cognii — feedback for review

Canvas: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX (page “Feedback for review”)

## 1. Parent · Home, daytime (25) (Small)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-2-Screen
- Comment: “cut your family will send something soon.”
- Change: Remove the hint line under “Good afternoon, Roberto” on the empty home.
- Where: `public/app.js, renderParent(), the sn-hint line`

## 2. Parent · Home, daytime (25) (Medium)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-2-Screen
- Comment: “slideshow of family photos if empty”
- Change: When nothing is new, show family photos instead of the empty orb.
- Where: `public/app.js, renderParent()`
- Watch out: Conflicts with spec override 9: no looping motion on the parent’s screen. Option: one still photo that changes at most every hour, no animation. Decide with Edward.

## 3. Parent · Done (28) (Small)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-2-Screen
- Comment: “go back to home , don need to describe to senior”
- Change: After watching, go straight back to home. Drop “Maya will see how you felt”.
- Where: `public/app.js, finishWatch()`
- Watch out: That sentence also tells the senior they were recorded (rule: recording is never secret). Check the consent story still holds without it.

## 4. Parent · Video playing + recording (32) (Small)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-3-More-states
- Comment: “dont need to describe, main focus is the media”
- Change: Remove the caption and “From your daughter Maya” under the media while it plays. Let the media fill the space.
- Where: `public/app.js, watch(), the sn-caption and sn-from lines`
- Watch out: Keep the “Recording” badge: the spec requires it on screen.

## 5. Parent · “I’m done” showing (33) (Large · later)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-3-More-states
- Comment: “auto detect if their reaction is complete ideally.”
- Change: End the recording when the reaction is over, not on a timer.
- Where: `public/app.js, watch() timers: photo 12 s, video end + 2.5 s, 2 min cap`
- Watch out: Needs face or voice-activity detection. Not for the hackathon.

## 6. Parent · Tips (23) (Later)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-1-Setup
- Comment: “not final but future would be an always on app plugged in device and a single button for the senor to open a recevied media”
- Change: Future: a dedicated always-on, plugged-in device with one physical or on-screen button to open new media.
- Where: `Product direction, no code now`
- Watch out: Ties to the open decision “Senior device default: tablet on a stand or own phone”.

## 7. Parent · Start after reload (30) (Small)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-3-More-states
- Spotted by Claude: “Hint says “Tap once to turn on sound for Dad” on Dad’s own screen.”
- Change: Change to “Tap once to turn on sound”.
- Where: `public/app.js, parentApp(), start-screen hint`

## 8. Parent · Can’t connect (37) (Small)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Parent-3-More-states
- Spotted by Claude: “Shows the raw error “Failed to fetch” and gives no way forward.”
- Change: Drop the error text. Retry by itself every few seconds; keep one calm sentence.
- Where: `public/app.js, parentApp(), the catch block`
- Watch out: Spec 1.3 says the parent’s screen never shows connection problems.

## 9. Family · Onboarding, whole flow (Medium)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Main
- Comment: “ways to reduce the steps for onboarding so they get to value asap”
- Change: Cut the 11 steps before the camera. Keep name, who it’s for and the code; make the selfie optional; ask memory, loves and goal later, in context.
- Where: `public/app.js, FLOWS (onboarding engine)`

## 10. Family · What they love (07) (Small)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Main
- Comment: “option to skip or type ur own”
- Change: Add “Skip” and a “Something else…” chip that opens a text field.
- Where: `public/app.js, FLOWS, the loves step`

## 11. Family · Onboarding look (02) (Medium)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Main
- Comment: “this should reflect the brand that is from the senior”
- Change: Bring the senior screen’s look (warm light, brick red, no blue) into onboarding.
- Where: `public/app.css tokens; spec override 9`
- Watch out: Needs Gilbert to confirm. This is the open decision “ICP palette scope: parent’s screen only or the whole brand”.

## 12. Family · Capture and send (13) (Later)
- Screen: https://claude.ai/artifact/VeLY2JRyxqLQjvK1n7shPX#artboard-Family-2-Capture-and-send
- Comment: “if they add a recent or historical moment, how do they record that in the future storyline? not important for now”
- Change: Let a family member add an older photo with its real date, so it sits in the right place in the storyline.
- Where: `public/app.js, storyline + library upload`
- Watch out: Marked “not important for now”.
