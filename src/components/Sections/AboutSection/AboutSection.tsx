import React, { useRef } from "react";

import { Trans, useTranslation } from "react-i18next";

import styles from "./AboutSection.module.scss";

import {
  Button,
  ButtonGroup,
  Section,
  Separator,
  Text,
  Title,
} from "@/components";

import {
  IconLogoGitHub,
  IconLogoInstagram,
  IconLogoTelegram,
  IconLogoThreads,
  IconLogoTikTok,
  IconLogoVK,
} from "@/assets/icons";

import myPhoto from "../../../assets/image/me.jpg";

interface AboutSectionProps {
  id?: string;
}

export const AboutSection = ({ id }: AboutSectionProps) => {
  const { t } = useTranslation();

  const startDate = new Date("2019-10-01"); // Замените на нужную дату начала
  const today = new Date();
  let yearsExperience = today.getFullYear() - startDate.getFullYear();

  // Корректируем, если в этом году день ещё не наступил (по месяцам и дням)
  if (
    today.getMonth() < startDate.getMonth() ||
    (today.getMonth() === startDate.getMonth() &&
      today.getDate() < startDate.getDate())
  ) {
    yearsExperience -= 1;
  }

  const photoRef = useRef<HTMLDivElement>(null);

  // Тот же механизм, что в ServiceCard: позиция курсора → CSS-переменные
  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!photoRef.current) return;

    const rect = photoRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Наклон мягче, чем у карточек услуг: фото крупное, 10° смотрятся резко.
    // Хотите карточное поведение — верните множители *-10 и * 10
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    photoRef.current.style.setProperty("--mouse-x", `${x}px`);
    photoRef.current.style.setProperty("--mouse-y", `${y}px`);
    photoRef.current.style.setProperty("--rotate-x", `${rotateX}deg`);
    photoRef.current.style.setProperty("--rotate-y", `${rotateY}deg`);
  };

  const handlePhotoMouseLeave = () => {
    if (!photoRef.current) return;
    photoRef.current.style.setProperty("--rotate-x", "0deg");
    photoRef.current.style.setProperty("--rotate-y", "0deg");
  };

  const info = [
    {
      title: t("section.about.info.experience"),
      content: String(yearsExperience),
    },
    {
      title: t("section.about.info.projects"),
      content: "50",
    },
    {
      title: t("section.about.info.coffee"),
      content: "∞",
    },
  ];

  const social = [
    {
      icon: <IconLogoTelegram />,
      href: "https://t.me/alexander_tihonovich",
      label: t("aria_label.social.telegram"),
    },
    {
      icon: <IconLogoInstagram />,
      href: "https://www.instagram.com/alexander_tihonovich",
      label: t("aria_label.social.instagram"),
    },
    {
      icon: <IconLogoVK />,
      href: "https://vk.com/alexander_tihonovich",
      label: t("aria_label.social.vk"),
    },
    {
      icon: <IconLogoThreads />,
      href: "https://www.threads.com/@alexander_tihonovich",
      label: t("aria_label.social.threads"),
    },
    {
      icon: <IconLogoGitHub />,
      href: "https://github.com/R-o-t-I",
      label: t("aria_label.social.github"),
    },
    {
      icon: <IconLogoTikTok />,
      href: "https://www.tiktok.com/@alexander_tihonovich",
      label: t("aria_label.social.tiktok"),
    },
  ];

  return (
    <Section id={id} className={styles.wrapper}>
      <div className={styles.about_wrapper}>
        <Text className={styles.greeting} variant="span" size="sm">
          <span className={styles.wave}>👋</span>
          {t("section.about.greeting")}
        </Text>
        <div className={styles.middle}>
          <Title variant="span" size="lg" className={styles.name}>
            {t("section.about.first_name")}
            <br />
            <span>{t("section.about.last_name")}</span>
          </Title>
          <Text variant="p" mode="secondary">
            <Trans
              t={t}
              i18nKey="section.about.description"
              components={[
                <a
                  key="0"
                  className="underline"
                  href="https://vk.com/skyreglis"
                  target="_blank"
                  rel="noreferrer"
                >
                  SkyReglis Studio
                </a>,
              ]}
            />
          </Text>
          <ButtonGroup stretched>
            <Button
              mode="primary"
              stretched
              onClick={() => {
                const element = document.getElementById("projects");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {t("button.view_projects")}
            </Button>
            <Button
              mode="secondary"
              stretched
              onClick={() => {
                const element = document.getElementById("contacts");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {t("button.contact")}
            </Button>
          </ButtonGroup>
        </div>
        <div className={styles.info_wrapper}>
          {info.map((item, index) => (
            <React.Fragment key={index}>
              <div className={styles.item}>
                <Title align="center">{item.content}+</Title>
                <Text
                  className={styles.text}
                  mode="secondary"
                  size="xs"
                  align="center"
                >
                  {item.title}
                </Text>
              </div>
              {index < info.length - 1 && <Separator direction="vertical" />}
            </React.Fragment>
          ))}
        </div>
      </div>
      <div
        ref={photoRef}
        className={styles.photo_wrapper}
        onMouseMove={handlePhotoMouseMove}
        onMouseLeave={handlePhotoMouseLeave}
      >
        <div className={styles.photo_glow} aria-hidden="true" />
        <img
          className={styles.image}
          src={myPhoto}
          alt={t("aria_label.photo.me")}
        />
        <div className={styles.bottom_wrapper}>
          <div className={styles.status_wrapper}>
            <Text className={styles.title}>
              <span className={`${styles.status} ${styles.status_available}`} />
              {t("section.about.status.title")}
            </Text>
            <Text mode="secondary" className={styles.description}>
              {t("section.about.status.description")}
            </Text>
          </div>
          <div className={styles.social_wrapper}>
            {social.map((item, index) => (
              <React.Fragment key={index}>
                <a
                  href={item.href}
                  target="_blank"
                  className={styles.icon_wrapper}
                  aria-label={`${item.label}`}
                >
                  {item.icon}
                </a>
                {index < social.length - 1 && (
                  <Separator direction="vertical" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.mobile_bottom}>
        <div className={styles.bottom_wrapper}>
          <div className={styles.status_wrapper}>
            <Text className={styles.title}>
              <span className={`${styles.status} ${styles.status_available}`} />
              {t("section.about.status.title")}
            </Text>
            <Text mode="secondary" className={styles.description}>
              {t("section.about.status.description")}
            </Text>
          </div>
          <div className={styles.social_wrapper}>
            {social.map((item, index) => (
              <React.Fragment key={index}>
                <a
                  href={item.href}
                  target="_blank"
                  className={styles.icon_wrapper}
                  aria-label={`${item.label}`}
                >
                  {item.icon}
                </a>
                {index < social.length - 1 && (
                  <Separator direction="vertical" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};
