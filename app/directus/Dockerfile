# Собираем расширения TypeScript до запуска Directus.
FROM node:24-alpine AS extensions
WORKDIR /work
COPY app/shared ./app/shared
COPY app/directus/extensions/calc-nutrition ./app/directus/extensions/calc-nutrition
COPY app/directus/extensions/member-cabinet ./app/directus/extensions/member-cabinet
RUN cd app/directus/extensions/calc-nutrition && npm ci && npm run build
RUN cd app/directus/extensions/member-cabinet && npm install && npm run build

FROM directus/directus:12.5.0
COPY --from=extensions /work/app/directus/extensions/calc-nutrition/package.json /directus/extensions/calc-nutrition/package.json
COPY --from=extensions /work/app/directus/extensions/calc-nutrition/dist /directus/extensions/calc-nutrition/dist
COPY --from=extensions /work/app/directus/extensions/member-cabinet/package.json /directus/extensions/member-cabinet/package.json
COPY --from=extensions /work/app/directus/extensions/member-cabinet/dist /directus/extensions/member-cabinet/dist
# nodemailer — runtime-зависимость SMTP-уведомлений.
COPY --from=extensions /work/app/directus/extensions/member-cabinet/node_modules/nodemailer /directus/extensions/member-cabinet/node_modules/nodemailer
