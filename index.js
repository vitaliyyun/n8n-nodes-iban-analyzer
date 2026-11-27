// n8n loads the node and credential from the "n8n" attribute of
// package.json, not from here. This exists so that `main` resolves: a
// manifest pointing at a file the tarball does not carry is the kind of
// thing a package scanner fails on.
module.exports = {};
