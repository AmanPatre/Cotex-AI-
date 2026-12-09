import PDFDocument from "pdfkit";

export const generatePDF = async (data) => {
  try {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
        info: {
          Author: "Cortex AI",
          Title: data.title,
          Creator: "Cortex AI ",
        },
      });
      // for collecting our data in the form of chunks and addint to our chunks array
      // Llm builds the pdf by chunks so this would add these chunks in the chunks array.
      const chunks = [];
      doc.on("data", (chunk) => {
        chunks.push(chunk);
      });

      //after the document has been created that is it has ended so concatenate all the buffer chunks
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      //if some error comes then reject the promise
      doc.on("error", reject);

      doc
        .fontSize(28)
        .text(data.title, {
          align: "center",
        })
        .fillColor("#111827");

      if (data.subtitle) {
        doc.moveDown(0.5);
        doc
          .fontSize(12)
          .text(data.subtitle, {
            align: "center",
          })
          .fillColor("#6B7280");
      }

      doc.moveDown(2);

      data.sections?.forEach((s) => {
        doc
          .fontSize(18)
          .text(s.heading)
          .fillColor("#111827");

          doc.moveDown(0.5)

        s.points?.forEach((p) => {
          doc
            .fontSize(12)
            .text("• " + p, {
              lineGap: 5,
            })
            .fillColor("#111827");
        });
      });

      doc.end();
    });
    
  } catch (error) {}
};
