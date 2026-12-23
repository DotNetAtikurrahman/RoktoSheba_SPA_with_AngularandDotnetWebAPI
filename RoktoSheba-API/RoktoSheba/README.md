# RoktoSheba API
1. Extract the zip and open RoktoSheba.slnx in Visual Studio 2026.
2. Set RoktoSheba.API as startup project (if not already) and press F5.

The database is created on first run in LocalDB. For another SQL Server, edit API/appsettings.json.
EnsureCreated does not update an existing schema; use EF migrations (and remove EnsureCreated) once the model starts changing.
POST/PUT use multipart/form-data; image field name: photo.
