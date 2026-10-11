
const { spawn } = require("child_process");
const path = require("path");

function analyzeResumeWithPython(pdfPath, jobDescription) {
  return new Promise((resolve, reject) => {

    const pythonPath = process.env.PYTHON_BIN || (process.platform === "win32" ? path.resolve(
      __dirname,
      "../../ai-service/venv/Scripts/python.exe"
    ) : "python3");

    const scriptPath = path.resolve(
      __dirname,
      "../../ai-service/analyze_resume.py"
    );

    const pythonProcess = spawn(pythonPath, [
      scriptPath,
      pdfPath,
      jobDescription
    ]);
    const timer = setTimeout(() => {
      pythonProcess.kill("SIGKILL");
      reject(new Error("Python analysis timed out"));
    }, 60000);

    let output = "";
    let errorOutput = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    pythonProcess.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        return reject(
          new Error(errorOutput || "Python process failed")
        );
      }

      try {
        const result = JSON.parse(output);
        resolve(result);
      } catch (error) {
        reject(new Error("Invalid JSON returned by Python"));
      }
    });
  });
}

module.exports = { analyzeResumeWithPython };
