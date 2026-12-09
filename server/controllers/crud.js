const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/helpers');

/**
 * Generic CRUD used by the admin panel and the restaurant-owner menu manager.
 * scope(req)  -> extra filter that every read/update/delete must satisfy (ownership)
 * inject(req) -> fields forced onto created documents (e.g. restaurant id)
 */
module.exports = function crud({ Model, populate = [], search = [], sort = '-createdAt', normalize = (b) => b, validate, scope = () => ({}), inject = () => ({}), afterRemove, protectSelf = false }) {
  const strip = (body) => {
    const out = { ...body };
    for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
    return normalize(out);
  };
  const fetchOne = (id) => Model.findById(id).populate(populate);

  return {
    list: asyncHandler(async (req, res) => {
      const { search: term, page = 1, limit = 20, ...filters } = req.query;
      const q = { ...scope(req) };
      for (const [k, v] of Object.entries(filters)) if (typeof v === 'string' && v !== '' && Model.schema.path(k)) q[k] = v;
      if (term && search.length) q.$or = search.map((f) => ({ [f]: new RegExp(escapeRegex(term), 'i') }));
      const p = Math.max(1, Number(page)), l = Math.min(100, Number(limit));
      const [data, total] = await Promise.all([
        Model.find(q).populate(populate).sort(sort).skip((p - 1) * l).limit(l),
        Model.countDocuments(q),
      ]);
      res.json({ success: true, data, total, page: p, pages: Math.ceil(total / l) });
    }),

    create: asyncHandler(async (req, res) => {
      const body = { ...strip(req.body), ...inject(req) };
      if (validate) await validate(body, req);
      const doc = await Model.create(body);
      res.status(201).json({ success: true, data: await fetchOne(doc._id) });
    }),

    update: asyncHandler(async (req, res) => {
      const doc = await Model.findOne({ _id: req.params.id, ...scope(req) });
      if (!doc) throw new AppError('Not found', 404);
      const body = { ...strip(req.body), ...inject(req) };
      if (validate) await validate(body, req, doc);
      if (protectSelf && String(doc._id) === String(req.user._id) && (body.isBlocked === true || body.isBlocked === 'true' || (body.role && body.role !== doc.role))) {
        throw new AppError('You cannot block or change the role of your own account');
      }
      doc.set(body);
      await doc.save();
      res.json({ success: true, data: await fetchOne(doc._id) });
    }),

    remove: asyncHandler(async (req, res) => {
      if (protectSelf && req.params.id === String(req.user._id)) throw new AppError('You cannot delete your own account');
      const doc = await Model.findOneAndDelete({ _id: req.params.id, ...scope(req) });
      if (!doc) throw new AppError('Not found', 404);
      if (afterRemove) await afterRemove(doc);
      res.json({ success: true });
    }),
  };
};
