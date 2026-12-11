import { defineField, defineType } from "sanity";

export const reelType = defineType({
  name: "reel",
  title: "Maker Spotlight Reels",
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
      name: "handle",
      title: "Creator Handle (e.g. @makersark.in)",
      type: "string",
      initialValue: "@makersark.in",
    }),
    defineField({
      name: "tag",
      title: "Tag",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "duration",
      title: "Duration (e.g. 0:32)",
      type: "string",
      initialValue: "0:30",
    }),
    defineField({
      name: "views",
      title: "Views Label (e.g. 14.2K)",
      type: "string",
      initialValue: "1.2K",
    }),
    defineField({
      name: "likes",
      title: "Likes Label",
      type: "string",
      initialValue: "120",
    }),
    defineField({
      name: "comments",
      title: "Comments Label",
      type: "string",
      initialValue: "18",
    }),
    defineField({
      name: "audio",
      title: "Audio Track Label",
      type: "string",
      initialValue: "Original Studio Audio",
    }),
    defineField({
      name: "image",
      title: "Cover Poster Image",
      type: "image",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "videoUrl",
      title: "Direct MP4 Video URL (Optional)",
      type: "url",
    }),
    defineField({
      name: "instagramUrl",
      title: "Instagram Reel URL (Optional)",
      type: "url",
    }),
    defineField({
      name: "description",
      title: "Description",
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
      subtitle: "handle",
      media: "image",
    },
  },
});
