import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import AcademicCalendarBlock from '@/blocks/AcademicCalendar/Component'
import { AcademicProgramsBlock } from '@/blocks/AcademicPrograms/Component'
import { AdmissionsGuideBlock } from '@/blocks/AdmissionsGuide/Component'
import AdmissionsInfoBlock from '@/blocks/AdmissionsInfo/Component'
import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CampusDirectoryBlock } from '@/blocks/CampusDirectory/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { DepartmentOverviewBlock } from '@/blocks/DepartmentOverview/Component'
import { EditorialStoryBlock } from '@/blocks/EditorialStory/Component'
import { EventsCalendarBlock } from '@/blocks/EventsCalendar/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { HighlightsBlock } from '@/blocks/Highlights/Component'
import { ImageTextBlock } from '@/blocks/ImageText/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { MentorUniversitiesBlockComponent } from '@/blocks/MentorUniversities/Component'
import { MissionVisionBlockComponent } from '@/blocks/MissionVision/Component'
import ProgramPathwayBlock from '@/blocks/ProgramPathway/Component'
import { ProgramTracksBlock } from '@/blocks/ProgramTracks/Component'
import { UniversityOrganigramBlock } from '@/blocks/UniversityOrganigram/Component'

const blockComponents = {
  academicCalendar: AcademicCalendarBlock,
  academicPrograms: AcademicProgramsBlock,
  admissionsGuide: AdmissionsGuideBlock,
  admissionsInfo: AdmissionsInfoBlock,
  archive: ArchiveBlock,
  campusDirectory: CampusDirectoryBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  departmentOverview: DepartmentOverviewBlock,
  editorialStory: EditorialStoryBlock,
  eventsCalendar: EventsCalendarBlock,
  formBlock: FormBlock,
  highlights: HighlightsBlock,
  imageText: ImageTextBlock,
  mediaBlock: MediaBlock,
  mentorUniversities: MentorUniversitiesBlockComponent,
  missionVision: MissionVisionBlockComponent,
  programPathway: ProgramPathwayBlock,
  programTracks: ProgramTracksBlock,
  universityOrganigram: UniversityOrganigramBlock,
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              return (
                <Fragment key={block.id || index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} disableInnerContainer />
                </Fragment>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
