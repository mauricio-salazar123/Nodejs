const z = require('zod');

const schema = z.object({
    title: z.string({
        invalid_type_error: 'El título debe ser una cadena de texto',
        required_error: 'El título es obligatorio'
    }),
    year: z.number().int().positive().gte(1900).max(2024),
    director: z.string(),
    duration: z.number().int().positive(),
    rate: z.number().int().min(0).max(10).default(5),
    poster: z.string().url({
        message: 'El poster debe ser una URL válida'
    }).endsWith('.jpg'),
    genre: z.array(z.enum(['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller','Crime']))
});

function validateMovie(movie) {
    return schema.safeParse(movie);
}
function validatePartialMovie(object){
    return schema.partial().safeParse(object);
}

module.exports = { validateMovie, validatePartialMovie };