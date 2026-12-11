import { defineField, defineType } from "sanity";

export const ideaType = defineType({
  name: "idea",
  title: "Moodboards & Ideas",
  type: "document",
  fields: [
    defineField({
      name: "numericId",
      title: "Numeric ID",
      type: "number",
      validation: (Rule) => Rule.required().integer().positive(),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "tag",
      title: "Tag / Category",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "meta",
      title: "Duration & Level (e.g. 15 min · Beginner)",
      type: "string",
      initialValue: "15 min · Beginner",
    }),
    defineField({
      name: "image",
      title: "Moodboard Image",
      type: "image",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Overview",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "steps",
      title: "Step-by-Step Guide",
      type: "array",
      of: [{ type: "text" }],
    }),
    defineField({
      name: "featuredProductSlug",
      title: "Featured Product Slug",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "tag",
      media: "image",
    },
  },
});
