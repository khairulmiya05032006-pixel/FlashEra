const sanitizeHtml = jest.fn((html) => html);
sanitizeHtml.defaults = {
  allowedTags: [],
  allowedAttributes: {}
};
module.exports = sanitizeHtml;
