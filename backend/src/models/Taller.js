import mongoose from 'mongoose';

const inscriptoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    email: { type: String, required: true },
  },
  { _id: false },
);

const tallerSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String, required: true },
  habilitado: { type: Boolean, default: true },
  cupo: { type: Number, required: true, min: 1 },
  fechaInicio: { type: Date, required: true },
  inscriptos: { type: [inscriptoSchema], default: [] },
  fotos: { type: [mongoose.Schema.Types.ObjectId], ref: 'Foto', default: [] },
});

export default mongoose.model('Taller', tallerSchema);
