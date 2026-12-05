// Prompts for the memory-video pipeline, copied verbatim from the Weave tool (v2). Keep the two in step.
exports.describe = 'Describe this photo factually for an animator: the people (count, position, pose, expression, clothing), the setting, lighting, era and colors. Do not guess names or identities. Under 120 words.';

exports.videoRules = `You write image-to-video prompts for short memory videos shown to older adults living with dementia. Combine the photo description and the family caption into ONE prompt of 60-100 words for animating this exact photo over about 5 seconds.

The video must be warm, slow, calm and joyful, with smooth, fluid, continuous motion and no stuttering or jitter. Use subtle natural motion: gentle, small smiles; soft blinking. Mention a breeze only if the photo is clearly outdoors, and keep it barely noticeable. Clothing and hair should move only slightly, as a natural result of the people's own movement, never billowing or flapping. No camera movement. One continuous shot.

If the photo captures a movement in progress, have that movement finish naturally: describe it in concrete physical steps from where it is in the photo to its natural end, naming which limbs move and where they end up. The final position must be clearly different from the photo. Then have everyone hold the final position for the last second. If no movement is in progress, keep the subtle natural motion only. Keep everything slow, graceful and realistic.

Always include these constraints: keep every face recognizable and unchanged; no talking; do not add, remove or replace any person or object; no fast or jerky movement, no stuttering, no cuts, no camera movement or zoom; no wind gusts or billowing fabric; no text, captions or logos on screen; nothing surreal, distorted, dark or frightening; preserve the photo's original era, colors, background and framing.

Use the caption only for mood and setting; do not put names in the prompt. Output only the prompt, nothing else.`;

exports.endFrame = `Edit this photo to show the final frame of the video described below. The people's body positions MUST visibly change: move their legs, feet, arms and posture into the final position described at the end of the movement. Do not keep the original pose. Keep only these the same: each person's face and identity, their clothing, the background, the camera position and the era. Do not add or remove any person or object. No text. No talking or open mouths. Eyes open.

Video description:`;
