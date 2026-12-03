(() => {
  const byId = id => document.getElementById(id);
  const fixed = value => value.toFixed(2).replace("-", "−");

  function initPairs(figure) {
    const slider = byId("pairs-output");
    const copy = byId("pairs-copy");
    const marker = byId("pairs-first-marker");

    function update() {
      const c = Number(slider.value);
      const a = copy.checked ? 0 : c ** 2;
      const b = copy.checked ? 0 : (c - 2) ** 2;
      const loss = (a + b) / 2;
      const error = (c - 1) ** 2;

      slider.disabled = copy.checked;
      slider.setAttribute("aria-valuetext", fixed(c) + ", average loss " + fixed(loss));
      byId("pairs-output-value").textContent = copy.checked ? "0 and 2" : fixed(c);
      byId("pairs-a").textContent = fixed(a);
      byId("pairs-b").textContent = fixed(b);
      byId("pairs-loss").textContent = fixed(loss);
      byId("pairs-floor-bar").style.width = copy.checked ? "0" : "20%";
      byId("pairs-error-bar").style.width = copy.checked ? "0" : (error * 20) + "%";
      byId("pairs-decomposition").textContent = copy.checked
        ? "Now the model can just copy the answer."
        : "Floor 1 + prediction error " + fixed(error) + ".";
      const firstOutput = copy.checked ? 0 : c;
      marker.setAttribute("transform", "translate(" + (98 + 72 * firstOutput) + ",0)");
      marker.querySelector("text").textContent = fixed(firstOutput);
      byId("pairs-second-marker").setAttribute("visibility", copy.checked ? "visible" : "hidden");
      figure.querySelector(".pairs-line").setAttribute("aria-label", copy.checked
        ? "Model outputs coincide with the two targets, 0 and 2."
        : "Targets at 0 and 2, with mean 1 and model output " + fixed(c));
    }

    slider.addEventListener("input", update);
    copy.addEventListener("change", update);
    update();
    figure.querySelector(".pairs-controls").hidden = false;
  }

  const centers = [[-2, -2], [0, 2], [2, -1]];
  const sigma = 0.5;
  const tau = 0.5;
  function whichBlobFloor(x, y) {
    const noisyVariance = tau ** 2 + sigma ** 2;
    const weights = centers.map(([cx, cy]) =>
      Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * noisyVariance)));
    const total = weights.reduce((a, b) => a + b, 0);
    const probabilities = weights.map(w => w / total);
    // Pairwise squared distances give the trace of the covariance of the component means.
    let spread = 0;
    for (let i = 0; i < centers.length; i++) {
      for (let j = i + 1; j < centers.length; j++) {
        const dx = centers[i][0] - centers[j][0];
        const dy = centers[i][1] - centers[j][1];
        spread += probabilities[i] * probabilities[j] * (dx ** 2 + dy ** 2);
      }
    }
    const centerScale = sigma ** 2 / noisyVariance;
    return spread * centerScale ** 2 / (2 * sigma ** 4);
  }

  function initMap(figure) {
    const plane = figure.querySelector(".blob-plane");
    const point = figure.querySelector(".blob-point");
    const xControl = byId("blob-x");
    const yControl = byId("blob-y");
    const limit = Number(xControl.max);

    function update() {
      const x = Number(xControl.value);
      const y = Number(yControl.value);
      const which = whichBlobFloor(x, y);
      byId("blob-x-value").textContent = fixed(x);
      byId("blob-y-value").textContent = fixed(y);
      byId("blob-which").textContent = fixed(which);
      byId("blob-total").textContent = fixed(2 + which);
      xControl.setAttribute("aria-valuetext", fixed(x) + ", which-blob part " + fixed(which));
      yControl.setAttribute("aria-valuetext", fixed(y) + ", which-blob part " + fixed(which));
      point.style.left = (50 + x * 50 / limit) + "%";
      point.style.top = (50 - y * 50 / limit) + "%";
    }

    function select(event) {
      const rect = plane.getBoundingClientRect();
      xControl.value = ((event.clientX - rect.left) / rect.width * 2 - 1) * limit;
      yControl.value = (1 - (event.clientY - rect.top) / rect.height * 2) * limit;
      update();
    }

    plane.addEventListener("pointerdown", select);
    plane.addEventListener("pointermove", event => {
      if (event.pointerType !== "touch") select(event);
    });
    xControl.addEventListener("input", update);
    yControl.addEventListener("input", update);
    update();
    figure.classList.add("blob-active");
    figure.querySelector(".blob-controls").hidden = false;
  }

  if (byId("two-pairs")) initPairs(byId("two-pairs"));
  if (byId("which-blob")) initMap(byId("which-blob"));
})();
