const NUM_LINES = 15;
const LEFT_PAD = 10;
const RIGHT_PAD = 10;

const LINE_WIDTH = 2;

const BASE_HEIGHT = 220;
const BASE_WIDTH = 150;

const getTopLineNum = () => {
  return Math.floor((NUM_LINES - 5) / 2);
};

const getBotLineNum = () => {
  return getTopLineNum() + 4;
};

function makeStaff({ staffCanvasId, noteCanvasId, clef }) {
  const canvas = document.getElementById(staffCanvasId);
  const ctx = canvas.getContext("2d");
  const noteCanvas = document.getElementById(noteCanvasId);
  const noteCtx = noteCanvas.getContext("2d");
  const { height, width } = canvas.getBoundingClientRect();

  const lineHeight = height / NUM_LINES;
  ctx.lineWidth = LINE_WIDTH;
  ctx.strokeStyle = "black";
  noteCtx.lineWidth = LINE_WIDTH;
  noteCtx.strokeStyle = "black";

  registerListeners({
    ctx,
    canvas,
    noteCanvas,
    noteCtx,
    lineHeight,
    height,
    width,
    height,
    clef,
  });
}

const getMousePos = (canvas, evt) => {
  var rect = canvas.getBoundingClientRect();
  return {
    x: evt.clientX - rect.left,
    y: evt.clientY - rect.top,
  };
};

const throttle = (fn, time) => {
  let lastFired = 0;
  let timerId = null;
  return (...args) => {
    const now = Date.now();
    const shouldFire = now < lastFired + time;
    if (!shouldFire) {
      timerId = setTimeout(() => fn(...args), time);
    } else {
      clearTimeout(timerId);
      timerId = null;
      fn(...args);
      lastFired = now;
    }
  };
};

const registerListeners = ({
  ctx,
  canvas,
  noteCtx,
  lineHeight,
  width,
  height,
  clef,
}) => {
  const clefPicker = document.getElementById("clef");
  let note = null;
  clefPicker.addEventListener("change", (e) => {
    clef = e.target.value;
    drawStaff({
      ctx,
      noteCtx,
      canvas,
      lineHeight,
      height,
      width,
      height,
      clef,
      note,
    });
  });

  canvas.addEventListener(
    "mousemove",
    throttle((e) => {
      var mousePos = getMousePos(canvas, e);
      const mosYPos = mousePos.y - lineHeight / 2;
      const noteNum =
        Math.min(Math.round(((NUM_LINES * 2) / height) * mosYPos), 28) + 1;

      if (noteNum !== note) {
        note = noteNum;
        noteCtx.clearRect(0, 0, canvas.width, canvas.height);
        drawNote({
          ctx: noteCtx,
          height,
          lineHeight,
          clef,
          noteNum,
        });
      }
    }, 100),
    false,
  );
  canvas.addEventListener("mouseout", () => {
    note = null;
  });

  drawStaff({
    ctx,
    noteCtx,
    canvas,
    lineHeight,
    height,
    width,
    height,
    clef,
  });
};

const drawStaff = ({
  ctx,
  canvas,
  noteCtx,
  lineHeight,
  height,
  width,
  clef,
  note,
}) => {
  requestAnimationFrame(() => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let lineNumber = 0; lineNumber < NUM_LINES; lineNumber++) {
      ctx.beginPath();

      drawFullStaffLine({
        ctx,
        width,
        height,
        lineHeight,
        lineNumber,
      });
      ctx.stroke();
      drawClef({ ctx, height, clef });
      if (note) {
        drawNote({ ctx: noteCtx, clef, height, noteNum: note });
      }
    }

    ctx.beginPath();
    drawMeasureLine({
      ctx,
      leftPos: LEFT_PAD,
      height,
      lineHeight,
    });
    drawMeasureLine({
      ctx,
      leftPos: width - RIGHT_PAD,
      height,
      lineHeight,
    });
    ctx.stroke();
  });
};

const clefOffset = {
  treble: { offset: 6, octave: 4 },
  alto: { offset: 7, octave: 4 },
  bass: { offset: 1, octave: 3 },
};

const noteNumToNote = (note) => String.fromCharCode(note + 65);

const drawNote = ({ ctx, clef, height, ratio, lineHeight, noteNum }) => {
  const noteY = noteNum * (lineHeight / 2) - lineHeight / 2;
  drawImage({
    ctx,
    height: lineHeight,
    ratio,
    x: 90,
    y: noteY,
    filename: "whole-note.svg",
  });
  const topLineNum = getTopLineNum();
  const botLineNum = getBotLineNum();

  const { offset, octave: cleffOctave } = clefOffset[clef];
  const getNoteNumber = (note) => {
    const inverseNote = NUM_LINES * 2 - note;
    const actualNoteNum = (inverseNote + offset) % 7;
    return actualNoteNum;
  };
  const actualNoteNum = getNoteNumber(noteNum);
  const note = noteNumToNote(actualNoteNum);

  const midLineNum = topLineNum + 2;
  const middle = midLineNum * 2;

  const cNoteVal = 2;
  let current = middle;
  let octave = cleffOctave;
  if (noteNum < middle) {
    while (noteNum <= current) {
      if (getNoteNumber(current) === cNoteVal) {
        octave += 1;
      }
      current -= 1;
    }
  } else if (noteNum >= middle) {
    while (noteNum > current) {
      debugger;
      if (getNoteNumber(current) === cNoteVal) {
        octave -= 1;
      }
      current += 1;
    }
  }

  ctx.font = "48px serif";
  ctx.fillText(`${note}${octave}`, 10, 50);

  const legerWidth = 27;
  if (Math.floor(noteNum / 2) < topLineNum) {
    let legerLinesToDraw = Math.floor(topLineNum - noteNum / 2);
    ctx.beginPath();
    while (legerLinesToDraw > 0) {
      const y = (topLineNum - legerLinesToDraw) * lineHeight;
      ctx.moveTo(90, y);
      ctx.lineTo(90 + legerWidth, y);
      legerLinesToDraw -= 1;
    }
    ctx.stroke();
  }
  if (Math.ceil(noteNum / 2) > botLineNum) {
    let legerLinesToDraw = Math.floor(noteNum / 2 - botLineNum);
    ctx.beginPath();
    while (legerLinesToDraw > 0) {
      const y = (botLineNum + legerLinesToDraw) * lineHeight;
      ctx.moveTo(90, y);
      ctx.lineTo(90 + legerWidth, y);
      legerLinesToDraw -= 1;
    }
    ctx.stroke();
  }
};

const clefs = {
  treble: {
    filename: "GClef.svg",
    targetHeight: 100,
    ratio: 2.68666667,
    targetX: 20,
    targetY: 55,
  },
  alto: {
    filename: "CClef.svg",
    targetHeight: 60,
    ratio: 0.72,
    targetX: 20,
    targetY: 72,
  },
  bass: {
    filename: "FClef.svg",
    targetHeight: 50,
    ratio: 0.9,
    targetX: 20,
    targetY: 73,
  },
};

const imgCache = {};
const drawImageOnLoad = ({ img, ctx, width, height, x, y, filename }) => {
  const { width: imgWidth, height: imgHeight } = img;
  const ratio = imgWidth / imgHeight;

  const targetWidth = width ?? height * ratio;

  ctx.drawImage(img, 0, 0, imgWidth, imgHeight, x, y, targetWidth, height);
};
const drawImage = ({ ctx, width, height, ratio, x, y, filename }) => {
  if (height == null) {
    height = width * ratio;
  }
  if (imgCache[filename]) {
    drawImageOnLoad({
      ctx,
      width,
      height,
      x,
      y,
      filename,
      img: imgCache[filename],
    });
  } else {
    const img = new Image();
    const onLoad = () => {
      drawImageOnLoad({ ctx, width, height, x, y, filename, img });
      imgCache[filename] = img;
      img.removeEventListener("load", onLoad);
    };
    img.addEventListener("load", onLoad);
    img.src = filename;
  }
};

function drawClef({ ctx, height, clef }) {
  const { targetX, targetY, targetHeight, filename, ratio } = clefs[clef];
  drawImage({
    ctx,
    height: targetHeight,
    ratio,
    x: targetX,
    y: targetY,
    filename,
  });
}

function drawMeasureLine({ ctx, height, leftPos, lineHeight }) {
  const top = Math.floor((NUM_LINES - 5) / 2) * lineHeight;
  const bottom = top + (5 - 1) * lineHeight;
  ctx.moveTo(leftPos, top);
  ctx.lineTo(leftPos, bottom);
}

function drawFullStaffLine({ ctx, width, height, lineNumber, lineHeight }) {
  // We only want to draw the 5 lines of the staff
  const topLineNum = getTopLineNum();
  const botLineNum = getBotLineNum();
  const drawEverythingForDebugging = false;
  if (
    drawEverythingForDebugging ||
    (lineNumber >= topLineNum && lineNumber <= botLineNum)
  ) {
    const lineY = lineNumber * lineHeight;
    ctx.moveTo(LEFT_PAD, lineY);
    ctx.lineTo(width - RIGHT_PAD, lineY);
  }
}
