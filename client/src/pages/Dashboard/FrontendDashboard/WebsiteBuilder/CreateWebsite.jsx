import React, { useRef } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { TextField } from "@mui/material";
import { FormLayout, FormSection, FormActions } from "../../../../components/Forms/FormLayout";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import UploadMultipleFilesInput from "../../../../components/UploadMultipleFilesInput";
import UploadFileInput from "../../../../components/UploadFileInput";
import {
  LuBuilding2,
  LuCopyright,
  LuFileText,
  LuGlobe,
  LuImages,
  LuMapPin,
  LuMessageSquareQuote,
  LuPackage,
} from "react-icons/lu";

const DRAFT_KEY = "frontendCreateWebsiteDraft";

const defaultProduct = {
  type: "",
  name: "",
  cost: "",
  description: "",
};

const defaultTestimonial = {
  name: "",
  jobPosition: "",
  testimony: "",
  rating: 5,
};

const CreateWebsite = () => {
  const axios = useAxiosPrivate();
  const formRef = useRef(null);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      // hero/company
      companyName: "",
      title: "",
      subTitle: "",
      CTAButtonText: "",
      companyLogo: null,
      heroImages: [],
      gallery: [],
      // about
      about: [{ text: "" }],
      // products
      productTitle: "",
      products: [defaultProduct],
      // gallery
      galleryTitle: "",
      // testimonials
      testimonialTitle: "",
      testimonials: [defaultTestimonial],
      // contact
      contactTitle: "",
      mapUrl: "",
      websiteEmail: "",
      phone: "",
      address: "",
      // footer
      registeredCompanyName: "",
      copyrightText: "",
    },
  });

  const {
    fields: aboutFields,
    append: appendAbout,
    remove: removeAbout,
  } = useFieldArray({ control, name: "about" });

  const {
    fields: productFields,
    append: appendProduct,
    remove: removeProduct,
  } = useFieldArray({ control, name: "products" });

  const {
    fields: testimonialFields,
    append: appendTestimonial,
    remove: removeTestimonial,
  } = useFieldArray({ control, name: "testimonials" });

  const onSubmit = (values, e) => {
    const formEl = e?.target || formRef.current;
    const fd = new FormData(formEl);

    // Replace structured arrays with JSON
    const productsMeta = (values.products || []).map((p) => ({
      type: p.type,
      name: p.name,
      subtitle: p.subtitle,
      cost: p.cost,
      description: p.description,
    }));
    const testimonialsMeta = (values.testimonials || []).map((t) => ({
      name: t.name,
      jobPosition: t.jobPosition,
      testimony: t.testimony,
      rating: Number(t.rating) || 0,
    }));
    fd.set("about", JSON.stringify(values.about.map((p) => p.text)));
    fd.set("products", JSON.stringify(productsMeta));
    fd.set("testimonials", JSON.stringify(testimonialsMeta));

    for (const key of Array.from(fd.keys())) {
      if (/^(products|testimonials)\.\d+\./.test(key)) fd.delete(key);
    }

    fd.set("about", JSON.stringify(values.about.map((p) => p.text)));
    fd.append("companyLogo", values.companyLogo);

    fd.delete("heroImages");
    (values.heroImages || []).forEach((file) => fd.append("heroImages", file));

    fd.delete("gallery");
    (values.gallery || []).forEach((file) => fd.append("gallery", file));

    fd.delete("productImages");
    (values.products || []).forEach((p, i) => {
      (p.files || []).forEach((f) => fd.append(`productImages_${i}`, f));
    });

    fd.delete("testimonialImages");
    (values.testimonials || []).forEach((t, i) => {
      if (t?.file) fd.append(`testimonialImages_${i}`, t.file);
    });

    createWebsite(fd);
  };

  const { mutate: createWebsite, isPending: isCreateWebsiteLoading } =
    useMutation({
      mutationKey: ["create-website"],
      mutationFn: async (fd) => {
        const res = await axios.post("/api/editor/create-website", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data;
      },
      onSuccess: () => {
        toast.success("Website created successfully");
        reset();
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || "Failed to create website");
      },
    });

  const handleReset = () => {
    const node = formRef.current;
    node && node.reset();
    reset();
  };

  const handleSaveAsDraft = () => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(getValues()));
      toast.success("Website draft saved");
    } catch {
      toast.error("Unable to save draft");
    }
  };

  return (
    <FormLayout
      title="Create Website"
      icon={LuGlobe}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <FormActions
          onReset={handleReset}
          onSaveDraft={handleSaveAsDraft}
          isSubmitting={isCreateWebsiteLoading}
        />
      }
    >
      <FormSection title="Hero Section" icon={LuBuilding2}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="companyName"
            control={control}
            rules={{ required: "Company name is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Company Name"
                fullWidth
                helperText={errors?.companyName?.message}
                error={!!errors.companyName}
              />
            )}
          />
          <Controller
            name="title"
            control={control}
            rules={{ required: "Title is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Hero Title"
                fullWidth
                helperText={errors?.title?.message}
                error={!!errors.title}
              />
            )}
          />
          <Controller
            name="subTitle"
            control={control}
            rules={{ required: "Sub Title is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Hero Sub Title"
                fullWidth
                helperText={errors?.subTitle?.message}
                error={!!errors.subTitle}
              />
            )}
          />
          <Controller
            name="CTAButtonText"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="CTA Button Text"
                fullWidth
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="companyLogo"
            control={control}
            render={({ field }) => (
              <UploadFileInput
                id="companyLogo"
                value={field.value}
                label="Company Logo"
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            name="heroImages"
            control={control}
            render={({ field }) => (
              <UploadMultipleFilesInput
                {...field}
                name="heroImages" // important so FormData picks the files
                label="Hero Images"
                maxFiles={5}
                allowedExtensions={["jpg", "jpeg", "png", "pdf", "webp"]}
                id="heroImages"
              />
            )}
          />
        </div>
      </FormSection>

      {/* ABOUT */}
      <FormSection title="About" icon={LuFileText}>
        {aboutFields.map((field, index) => (
          <div
            key={field.id}
            className="rounded-xl border border-borderGray p-4 mb-3"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-pmedium">Para #{index + 1}</span>
              <button
                type="button"
                onClick={() => removeAbout(index)}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>
            <Controller
              name={`about.${index}.text`}
              control={control}
              rules={{ required: "About paragraph is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  label="About Paragraph"
                  fullWidth
                  multiline
                  minRows={3}
                  helperText={errors?.about?.[index]?.text?.message}
                  error={!!errors?.about?.[index]?.text}
                />
              )}
            />
          </div>
        ))}
        <div>
          <button
            type="button"
            onClick={() => appendAbout({ text: "" })}
            className="text-sm text-primary"
          >
            + Add Para
          </button>
        </div>
      </FormSection>

      {/* PRODUCTS */}
      <FormSection title="Products" icon={LuPackage}>
        <Controller
          name="productTitle"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label="Products Section Title"
              fullWidth
            />
          )}
        />

        {productFields.map((field, index) => (
          <div
            key={field.id}
            className="rounded-xl border border-borderGray p-4 mb-3"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-pmedium">Product #{index + 1}</span>
              <button
                type="button"
                onClick={() => removeProduct(index)}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Controller
                name={`products.${index}.type`}
                control={control}
                rules={{ required: "Type is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    label="Type"
                    fullWidth
                    helperText={errors?.products?.[index]?.type?.message}
                    error={!!errors?.products?.[index]?.type}
                  />
                )}
              />
              <Controller
                name={`products.${index}.name`}
                control={control}
                rules={{ required: "Name is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    label="Name"
                    fullWidth
                    helperText={errors?.products?.[index]?.name?.message}
                    error={!!errors?.products?.[index]?.name}
                  />
                )}
              />

              <div className="md:col-span-2">
                <Controller
                  name={`products.${index}.cost`}
                  control={control}
                  rules={{ required: "Cost is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Cost"
                      fullWidth
                      helperText={errors?.products?.[index]?.cost?.message}
                      error={!!errors?.products?.[index]?.cost}
                    />
                  )}
                />
              </div>
              <div className="md:col-span-2">
                <Controller
                  name={`products.${index}.description`}
                  control={control}
                  rules={{ required: "Description is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Description"
                      fullWidth
                      multiline
                      minRows={3}
                      helperText={
                        errors?.products?.[index]?.description?.message
                      }
                      error={!!errors?.products?.[index]?.description}
                    />
                  )}
                />
              </div>

              {/* productImages_${index} (multiple) */}
              <div className="md:col-span-2">
                <Controller
                  name={`products.${index}.files`}
                  control={control}
                  render={({ field }) => (
                    <UploadMultipleFilesInput
                      {...field}
                      label="Product Images"
                      maxFiles={15}
                      allowedExtensions={["jpg", "jpeg", "png", "webp", "pdf"]}
                      id={`products.${index}.files`}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        ))}

        <div>
          <button
            type="button"
            onClick={() => appendProduct({ ...defaultProduct })}
            className="text-sm text-primary"
          >
            + Add Product
          </button>
        </div>
      </FormSection>

      {/* GALLERY */}
      <FormSection title="Gallery" icon={LuImages}>
        <Controller
          name="galleryTitle"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label="Gallery Section Title"
              fullWidth
            />
          )}
        />

        <Controller
          name="gallery"
          control={control}
          render={({ field }) => (
            <UploadMultipleFilesInput
              {...field}
              name="gallery"
              label="Gallery Images"
              maxFiles={10}
              allowedExtensions={["jpg", "jpeg", "png", "pdf", "webp"]}
              id="gallery"
            />
          )}
        />
      </FormSection>

      {/* TESTIMONIALS */}
      <FormSection title="Testimonials" icon={LuMessageSquareQuote}>
        <Controller
          name="testimonialTitle"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label="Testimonials Section Title"
              fullWidth
            />
          )}
        />

        {testimonialFields.map((field, index) => (
          <div
            key={field.id}
            className="rounded-xl border border-borderGray p-4 mb-3"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-pmedium">Testimonial #{index + 1}</span>
              <button
                type="button"
                onClick={() => removeTestimonial(index)}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <Controller
                name={`testimonials.${index}.name`}
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    label="Name"
                    fullWidth
                    helperText={errors?.testimonials?.[index]?.name?.message}
                    error={!!errors?.testimonials?.[index]?.name}
                  />
                )}
              />
              <Controller
                name={`testimonials.${index}.jobPosition`}
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    label="Job Position"
                    fullWidth
                    helperText={
                      errors?.testimonials?.[index]?.jobPosition?.message
                    }
                    error={!!errors?.testimonials?.[index]?.jobPosition}
                  />
                )}
              />
              <div className="md:col-span-2">
                <Controller
                  name={`testimonials.${index}.rating`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      size="small"
                      label="Rating (1-5)"
                      fullWidth
                      inputProps={{ min: 1, max: 5 }}
                      helperText={errors?.testimonials?.[index]?.rating?.message}
                      error={!!errors?.testimonials?.[index]?.rating}
                    />
                  )}
                />
              </div>
              <div className="md:col-span-2">
                <Controller
                  name={`testimonials.${index}.testimony`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Testimony"
                      fullWidth
                      multiline
                      minRows={3}
                      helperText={
                        errors?.testimonials?.[index]?.testimony?.message
                      }
                      error={!!errors?.testimonials?.[index]?.testimony}
                    />
                  )}
                />
              </div>

              {/* testimonialImages_${index} (single) */}
              <div className="md:col-span-2">
                <Controller
                  name={`testimonials.${index}.file`}
                  control={control}
                  render={({ field }) => (
                    <UploadFileInput
                      value={field.value}
                      label="Testimonial Image"
                      onChange={field.onChange}
                      id={`testimonial-file-${index}`}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        ))}

        <div>
          <button
            type="button"
            onClick={() => appendTestimonial({ ...defaultTestimonial })}
            className="text-sm text-primary"
          >
            + Add Testimonial
          </button>
        </div>
      </FormSection>

      {/* CONTACT */}
      <FormSection title="Contact" icon={LuMapPin}>
        <Controller
          name="contactTitle"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label="Contact Section Title"
              fullWidth
            />
          )}
        />
        <Controller
          name="mapUrl"
          control={control}
          rules={{
            required: "Map URL is required",
            validate: (val) => {
              const MAP_EMBED_REGEX =
                /^https?:\/\/(www\.)?(google\.com|maps\.google\.com)\/maps\/embed(\/v1\/[a-z]+|\?pb=|\/?\?)/i;

              const v = (val || "").trim();

              return (
                MAP_EMBED_REGEX.test(v) ||
                "Enter a valid Google Maps *embed* URL (e.g. https://www.google.com/maps/embed?pb=...)"
              );
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              onChange={(e) => {
                // Optional: auto-extract src if a whole iframe was pasted
                const extractIframeSrc = (val = "") =>
                  val.match(/src=["']([^"']+)["']/i)?.[1] || val;
                const raw = e.target.value;
                const cleaned = extractIframeSrc(raw).trim();

                field.onChange(cleaned);
              }}
              size="small"
              label="Embed Map URL"
              fullWidth
              helperText={errors?.mapUrl?.message}
              error={!!errors.mapUrl}
            />
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <Controller
            name="websiteEmail"
            control={control}
            rules={{ required: "Email is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Email"
                fullWidth
                helperText={errors?.websiteEmail?.message}
                error={!!errors.websiteEmail}
              />
            )}
          />
          <Controller
            name="phone"
            control={control}
            rules={{ required: "Phone is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Phone"
                fullWidth
                helperText={errors?.phone?.message}
                error={!!errors.phone}
              />
            )}
          />
        </div>
        <Controller
          name="address"
          control={control}
          rules={{ required: "Address is required" }}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label="Address"
              fullWidth
              multiline
              minRows={2}
              helperText={errors?.address?.message}
              error={!!errors.address}
            />
          )}
        />
      </FormSection>

      {/* FOOTER */}
      <FormSection title="Footer" icon={LuCopyright} fullWidth>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="registeredCompanyName"
            control={control}
            rules={{ required: "Registered company name is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Registered Company Name"
                fullWidth
                helperText={errors?.registeredCompanyName?.message}
                error={!!errors.registeredCompanyName}
              />
            )}
          />
          <Controller
            name="copyrightText"
            control={control}
            rules={{ required: "Copyright text is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Copyright Text"
                fullWidth
                helperText={errors?.copyrightText?.message}
                error={!!errors.copyrightText}
              />
            )}
          />
        </div>
      </FormSection>
    </FormLayout>
  );
};

export default CreateWebsite;
