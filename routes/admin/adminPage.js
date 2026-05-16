// /routes/routes/admin/my_admin_b.js
// admin包括 ( button, grid, typography, formelementscomponent,
// 		chart, bsbasictable, icon-themify, kaowenkit, light-box)

// Helper function to render admin pages
const { renderAdminPage } = require("../../middleware/renderHelper");

// Admin Button Page
exports.adminButton = function (req, res) {
	try {
		renderAdminPage(req, res, 'button', {});
	} catch (err) {
		console.error('adminButton Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Grid Page
exports.adminGrid = function (req, res) {
	try {
		renderAdminPage(req, res, 'bs-grid', {});
	} catch (err) {
		console.error('adminGrid Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Typography Page
exports.adminTypography = function (req, res) {
	try {
		renderAdminPage(req, res, 'typography', {});
	} catch (err) {
		console.error('adminTypography Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Form Elements Page
exports.adminForm = function (req, res) {
	try {
		renderAdminPage(req, res, 'formelementscomponent', {});
	} catch (err) {
		console.error('adminForm Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Chart Page
exports.adminChart = function (req, res) {
	try {
		renderAdminPage(req, res, 'chart', {});
	} catch (err) {
		console.error('adminChart Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Table Page
exports.adminTable = function (req, res) {
	try {
		renderAdminPage(req, res, 'bsbasictable', {});
	} catch (err) {
		console.error('adminTable Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Themify Icons Page
exports.adminIconThemify = function (req, res) {
	try {
		renderAdminPage(req, res, 'icon-themify', {});
	} catch (err) {
		console.error('adminIconThemify Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Wen Kit Page
exports.adminwenKit = function (req, res) {
	try {
		renderAdminPage(req, res, 'kaowenkit', {});
	} catch (err) {
		console.error('adminwenKit Error:', err);
		res.redirect('/admin/error/');
	}
};

// Admin Light Box Page
exports.adminLightBox = function (req, res) {
	try {
		renderAdminPage(req, res, 'light-box', {});
	} catch (err) {
		console.error('adminLightBox Error:', err);
		res.redirect('/admin/error/');
	}
};