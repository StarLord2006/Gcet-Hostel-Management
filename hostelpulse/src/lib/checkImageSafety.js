let modelPromise = null;

async function getNsfwModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import("@tensorflow/tfjs");
      await tf.ready();
      const nsfwjs = await import("nsfwjs");
      return await nsfwjs.load();
    })();
  }
  return modelPromise;
}

export async function checkImageSafety(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image."));
      el.src = objectUrl;
    });

    try {
      const model = await getNsfwModel();
      const predictions = await model.classify(img);
      const scores = Object.fromEntries(predictions.map(p => [p.className, p.probability]));

      if ((scores.Porn || 0) > 0.5 || (scores.Hentai || 0) > 0.5 || (scores.Sexy || 0) > 0.78) {
        throw new Error("Blocked: Inappropriate or sexual content is not allowed.");
      }
    } catch (err) {
      if (err.message?.startsWith("Blocked:")) throw err;
      // If model CDN is unreachable offline, don't crash app
      console.warn("Safety model skipped:", err.message);
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
