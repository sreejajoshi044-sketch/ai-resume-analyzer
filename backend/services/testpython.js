
const path = require("path");

const {
  analyzeResumeWithPython
} = require("./services/pythonService");

const pdfPath = path.join(
  __dirname,
  "uploads",
  "sample.pdf"
);

const jobDescription = `
Python React.js Node.js Express.js
PostgreSQL Docker AWS Git
`;

async function test() {
  try {
    const result = await analyzeResumeWithPython(
      pdfPath,
      jobDescription
    );

    console.log("Python Connection Successful!");
    console.log(JSON.stringify(result, null, 2));

  } catch (error) {
    console.error("Error:", error.message);
  }
}

test();
