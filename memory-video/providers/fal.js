// fal.ai provider: not built yet ("mock now, fal later"). Planned pipeline, same as the Weave flow
// "Family Memory Photo to Gentle Video" (app.weavy.ai/flow/i752tQbypAAzTM9hGeXp91, tool v2):
//   1. fal-ai/esrgan            scale 2, face: false (no face redraw); no colour correction
//   2. fal-ai/any-llm/vision    describe the photo (../prompts.js describe)
//   3. fal-ai/any-llm           write the video prompt (../prompts.js videoRules as system prompt)
//   4. google/nano-banana-2-lite/edit   end frame = enhanced photo + prompts.endFrame + video prompt
//   5. bytedance/seedance-2.0/mini/image-to-video  image_url, end_image_url, prompt,
//      duration "5", resolution "720p", aspect_ratio "auto", generate_audio false (defaults differ!)
// Needs FAL_KEY. Until then this throws, so the memory stays a photo.
exports.generate = async () => {
  if (!process.env.FAL_KEY) throw new Error('FAL_KEY is not set');
  throw new Error('fal provider not built yet');
};
