import Handlebars from "handlebars";

const templates: Record<string, string> = {
    invoice_v1: `
    <html>
      <body>
        <h1>Invoice</h1>
        <p>Customer: {{name}}</p>
        <p>Amount: {{amount}}</p>
      </body>
    </html>
  `
};

function getTemplate(templateId: string) {
    return templates[templateId] ?? "<html><body>Template not found</body></html>";
}

export function renderTemplate(templateId: string, data: any) {
    const source = getTemplate(templateId);
    const compileFn = Handlebars.compile(source);
    return compileFn(data);
}
